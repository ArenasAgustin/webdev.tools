import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Reply = (message: { id: string }) => object | null;

/** Answers each request with `reply`, or never when it returns null. */
function stubWorker(reply: Reply) {
  const instances: { terminate: ReturnType<typeof vi.fn>; requests: object[] }[] = [];
  vi.stubGlobal(
    "Worker",
    class {
      onmessage: ((event: { data: object }) => void) | null = null;
      onerror = null;
      terminate = vi.fn();
      requests: object[] = [];
      constructor() {
        instances.push(this);
      }
      postMessage(message: { id: string }) {
        this.requests.push(message);
        const response = reply(message);
        if (response) queueMicrotask(() => this.onmessage?.({ data: { id: message.id, ...response } }));
      }
    },
  );
  return instances;
}

describe("sass worker operations", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("runs in the worker even for a tiny input", async () => {
    const instances = stubWorker(() => ({ ok: true, value: "a{}" }));
    const { compileSassAsync } = await import("./worker");

    expect(await compileSassAsync("a{}", "less")).toEqual({ ok: true, value: "a{}" });
    expect(instances[0].requests[0]).toMatchObject({ action: "compile", dialect: "less" });
  });

  it("cancels a source that never finishes", async () => {
    vi.useFakeTimers();
    const instances = stubWorker(() => null);
    const { compileSassAsync, SASS_TIMEOUT_MS } = await import("./worker");

    const pending = compileSassAsync("@while true {}", "scss");
    await vi.advanceTimersByTimeAsync(SASS_TIMEOUT_MS);

    expect(await pending).toEqual({
      ok: false,
      error: { message: "La operación tardó más de 30 segundos y se canceló" },
    });
    expect(instances[0].terminate).toHaveBeenCalledOnce();
  });

  it("starts a fresh worker after the compiler failed to download", async () => {
    let online = false;
    const instances = stubWorker(() =>
      online
        ? { ok: true, value: "a{}" }
        : { ok: false, error: { message: "services.sass.loadError" } },
    );
    const { compileSassAsync } = await import("./worker");

    const failed = await compileSassAsync("a{}", "scss");
    expect(failed.ok).toBe(false);
    if (!failed.ok) expect(failed.error.message).toContain("No se pudo cargar el compilador");

    online = true;
    expect((await compileSassAsync("a{}", "scss")).ok).toBe(true);
    expect(instances).toHaveLength(2);
  });
});
