/** Must match the runtime cache name of the `/assets/*.js` route in vite.config.ts. */
export const ASSET_CACHE_NAME = "playground-assets";

/** Whether `url` is one of this site's build scripts, the files the service worker caches on use. */
export function isBuildScript(url: string, origin: string): boolean {
  const { origin: urlOrigin, pathname } = new URL(url);
  return urlOrigin === origin && /^\/assets\/[^/]+\.js$/.test(pathname);
}

/**
 * Scripts loaded on the very first visit, before the service worker controls the page,
 * never go through it. Add them to its cache so a playground opened on that visit also
 * works offline. Best effort: never throws.
 */
export async function warmAssetCache(): Promise<void> {
  try {
    if (!("serviceWorker" in navigator) || typeof caches === "undefined") return;
    if (navigator.serviceWorker.controller) return;
    await navigator.serviceWorker.ready;

    const cacheScript = async (url: string) => {
      // Any cache: the shell is already in Workbox's precache.
      if (await caches.match(url, { ignoreVary: true })) return;
      const cache = await caches.open(ASSET_CACHE_NAME);
      await cache.add(url);
    };
    // `buffered` replays the files loaded so far; later ones arrive as they finish.
    new PerformanceObserver((list) => {
      for (const { name } of list.getEntries()) {
        if (isBuildScript(name, window.location.origin)) {
          cacheScript(name).catch(() => undefined);
        }
      }
    }).observe({ type: "resource", buffered: true });
  } catch {
    // Offline caching is an optimization: never let it break the app.
  }
}
