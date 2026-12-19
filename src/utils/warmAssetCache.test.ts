import { afterEach, describe, expect, it, vi } from "vitest";
import { ASSET_CACHE_NAME, isBuildScript, warmAssetCache } from "./warmAssetCache";

describe("isBuildScript", () => {
  it.each([
    ["https://app.test/assets/css-abc.js", true],
    ["https://app.test/assets/index-abc.css", false],
    ["https://app.test/registerSW.js", false],
    ["https://cdn.test/assets/css-abc.js", false],
  ])("%s: %s", (url, expected) => {
    expect(isBuildScript(url, "https://app.test")).toBe(expected);
  });
});

describe("warmAssetCache", () => {
  afterEach(() => vi.unstubAllGlobals());

  const setup = (controller: object | null) => {
    const origin = window.location.origin;
    const add = vi.fn().mockResolvedValue(undefined);
    const open = vi.fn().mockResolvedValue({ add });
    const match = vi.fn((url: string) => Promise.resolve(url.includes("shell") ? {} : undefined));
    const observe = vi.fn();
    vi.stubGlobal("navigator", { serviceWorker: { controller, ready: Promise.resolve() } });
    vi.stubGlobal("caches", { open, match });
    vi.stubGlobal(
      "PerformanceObserver",
      class {
        private callback: (list: object) => void;
        constructor(callback: (list: object) => void) {
          this.callback = callback;
        }
        observe(options: object) {
          observe(options);
          const names = ["/assets/shell-1.js", "/assets/css-1.js", "/assets/a.css"];
          this.callback({ getEntries: () => names.map((name) => ({ name: origin + name })) });
        }
      },
    );
    return { origin, add, open, observe };
  };

  it("caches the scripts loaded before the first service worker took control", async () => {
    const { origin, add, open, observe } = setup(null);
    await warmAssetCache();
    await vi.waitFor(() => expect(add).toHaveBeenCalled());
    expect(observe).toHaveBeenCalledWith({ type: "resource", buffered: true });
    expect(open).toHaveBeenCalledWith(ASSET_CACHE_NAME);
    expect(add.mock.calls).toEqual([[`${origin}/assets/css-1.js`]]);
  });

  it("does nothing when a service worker already controls the page", async () => {
    const { observe } = setup({});
    await warmAssetCache();
    expect(observe).not.toHaveBeenCalled();
  });

  it("never throws", async () => {
    vi.stubGlobal("navigator", { serviceWorker: { ready: Promise.reject(new Error("no")) } });
    vi.stubGlobal("caches", {});
    await expect(warmAssetCache()).resolves.toBeUndefined();
  });
});
