import { describe, expect, it, vi } from "vitest";

const fs = process.getBuiltinModule("node:fs");
const html = fs.readFileSync(`${process.cwd()}/index.html`, "utf8");

/** The inline SW self-heal script (the only classic `<script>` in index.html). */
const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? "";

function runInlineScript(
  initialController: object | null,
  fetchServer: () => Promise<{ ok: boolean }> = () => Promise.resolve({ ok: true }),
) {
  const listeners: Record<string, () => void> = {};
  const reload = vi.fn();
  const serviceWorker = {
    controller: initialController,
    addEventListener: (type: string, listener: () => void) => {
      listeners[type] = listener;
    },
    getRegistration: () => Promise.resolve(undefined),
    getRegistrations: () => Promise.resolve([]),
  };
  const dispatchEvent = vi.fn();
  const windowListeners: Record<string, (event: object) => void> = {};
  const deleteCache = vi.fn().mockResolvedValue(true);
  const caches = { keys: () => Promise.resolve(["precache"]), delete: deleteCache };
  const fakeWindow: Record<string, unknown> = {
    location: { reload },
    addEventListener: (type: string, listener: (event: object) => void) => {
      windowListeners[type] = listener;
    },
    dispatchEvent,
    caches,
  };
  const fakeSessionStorage = { getItem: vi.fn(), setItem: vi.fn(), removeItem: vi.fn() };

  // Shadow the globals the script touches so it runs against the fakes.
  new Function("navigator", "window", "sessionStorage", "caches", "fetch", inlineScript)(
    { serviceWorker },
    fakeWindow,
    fakeSessionStorage,
    caches,
    fetchServer,
  );

  return {
    fireControllerChange: () => listeners.controllerchange?.(),
    failChunk: () =>
      windowListeners.unhandledrejection({
        reason: new TypeError("Failed to fetch dynamically imported module: /assets/a.js"),
      }),
    reload,
    deleteCache,
    dispatchEvent,
    fakeWindow,
  };
}

describe("index.html service worker bootstrap", () => {
  it("finds the inline script", () => {
    expect(inlineScript).toContain("controllerchange");
  });

  it("neither reloads nor announces an update when the first service worker claims the page", () => {
    const { fireControllerChange, reload, dispatchEvent } = runInlineScript(null);

    fireControllerChange();

    expect(reload).not.toHaveBeenCalled();
    expect(dispatchEvent).not.toHaveBeenCalled();
  });

  it("announces a new version instead of reloading when a new service worker takes over", () => {
    const { fireControllerChange, reload, dispatchEvent, fakeWindow } = runInlineScript({});

    fireControllerChange();

    expect(reload).not.toHaveBeenCalled();
    expect(fakeWindow.__swUpdateReady).toBe(true);
    expect(dispatchEvent).toHaveBeenCalledOnce();
    expect((dispatchEvent.mock.calls[0]?.[0] as Event).type).toBe("sw-update-ready");
  });

  it("clears the caches and reloads when a chunk is missing from a reachable server", async () => {
    const { failChunk, reload, deleteCache } = runInlineScript({});

    failChunk();

    await vi.waitFor(() => expect(reload).toHaveBeenCalledOnce());
    expect(deleteCache).toHaveBeenCalledWith("precache");
  });

  it("keeps the caches when a chunk fails to load because the user is offline", async () => {
    const fetchServer = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    const { failChunk, reload, deleteCache } = runInlineScript({}, fetchServer);

    failChunk();
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(fetchServer).toHaveBeenCalledOnce();
    expect(deleteCache).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });
});
