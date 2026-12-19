import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { visualizer } from "rollup-plugin-visualizer";
import { VitePWA } from "vite-plugin-pwa";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import wasm from "vite-plugin-wasm";
import { getPrecachedChunks, isPrecached } from "./src/utils/precache";

/**
 * Cross-origin isolation (SharedArrayBuffer for php-wasm). COEP credentialless,
 * not require-corp: cross-origin images/CSS/scripts without a CORP header still
 * load (without cookies), so the HTML preview can show external resources.
 * Safari does not support credentialless, so PHP is not isolated there.
 * Keep in sync with vercel.json.
 */
const CROSS_ORIGIN_ISOLATION_HEADERS = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "credentialless",
};

/**
 * Content-Security-Policy for the JS playground runner worker (src/workers/jsExecWorker.ts).
 * A dedicated worker enforces the policy delivered with its own script, so user code
 * there cannot fetch, open sockets or import() remote/data:/blob: modules (dynamic
 * import is syntax, so workerLockdown cannot remove it). 'unsafe-eval' is needed:
 * the runner compiles user code with the AsyncFunction constructor. Keep in sync
 * with vercel.json.
 */
const JS_RUNNER_WORKER_CSP = "default-src 'none'; script-src 'self' 'unsafe-eval'";
/** Dev: /src/workers/jsExecWorker.ts?worker_file…; build: /assets/jsExecWorker-<hash>.js */
const JS_RUNNER_WORKER_URL = /\/jsExecWorker(?:-[\w-]+)?\.(?:ts|js)(?:\?|$)/;

/** Adds JS_RUNNER_WORKER_CSP to the runner worker script in the dev and preview servers. */
function jsRunnerWorkerCsp(): Plugin {
  const addHeader = (server: { middlewares: Connect.Server }) => {
    server.middlewares.use((req, res, next) => {
      if (req.url && JS_RUNNER_WORKER_URL.test(req.url)) {
        res.setHeader("Content-Security-Policy", JS_RUNNER_WORKER_CSP);
      }
      next();
    });
  };
  return {
    name: "js-runner-worker-csp",
    configureServer: addHeader,
    configurePreviewServer: addHeader,
  };
}

/** Chunks in the service worker's precache; filled in by the build (see src/utils/precache.ts). */
let precachedChunks = new Set<string>();

function collectPrecachedChunks(): Plugin {
  return {
    name: "collect-precached-chunks",
    apply: "build",
    generateBundle(_options, bundle) {
      precachedChunks = getPrecachedChunks(
        Object.values(bundle).flatMap((file) =>
          file.type === "chunk" ? [{ ...file, size: file.code.length }] : [],
        ),
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  test: {
    globals: true,
    environment: "ssr", // Entorno SSR para compatibilidad con el resto de los tests
    setupFiles: "./vitest.setup.ts", // Archivo de setup para mocks globales
    pool: 'forks', // Usar forks para evitar problemas de memoria
    poolOptions: {
      forks: {
        maxForks: 1, // Limitar a 1 worker para evitar errores de memoria
      },
    },
  },
  plugins: [
    {
      name: "php-wasm-as-url",
      enforce: "pre" as const,
      resolveId(id: string, importer: string | undefined) {
        if (id.endsWith(".wasm") && !id.includes("?") && importer?.includes("@php-wasm")) {
          if (id.startsWith(".") && importer) {
            // Bypass vite-plugin-wasm by resolving directly — this.resolve() would
            // delegate to vite-plugin-wasm which returns a virtual \0 ID, then
            // appending ?url to that virtual ID causes a 500.
            return path.resolve(path.dirname(importer), id) + "?url";
          }
        }
      },
    },
    jsRunnerWorkerCsp(),
    wasm(),
    react(),
    nodePolyfills(),
    collectPrecachedChunks(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      manifest: false,
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        // Build-time social previews (scripts/og-images.mjs, scripts/prerender.mjs) are for
        // crawlers only: keep the 13 OG PNGs and per-route HTML shells out of the precache.
        // stats.html is the on-demand bundle report (see visualizer below).
        // The Sass compiler (3.3 MB) is over Workbox's size limit, which fails the build before
        // manifestTransforms can drop it.
        globIgnores: [
          "**/node_modules/**",
          "og/**",
          "playground/**/index.html",
          "stats.html",
          "assets/sass.default-*.js",
        ],
        // Precache only the app shell and the light playgrounds. The others, with their
        // editors, formatters and workers, are cached on first use (playground-assets).
        manifestTransforms: [
          (entries) => ({
            manifest: entries.filter(({ url }) => isPrecached(url, precachedChunks)),
            warnings: [],
          }),
        ],
        cleanupOutdatedCaches: true,
        // Auto-activate a new SW without waiting for a client SKIP_WAITING message.
        // Without this, a fresh SW can stay stuck in "waiting" while a stale SW keeps
        // serving the old precached index.html (and its broken chunks) forever.
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            urlPattern: /cdnjs\.cloudflare\.com/,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "cdn-assets",
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            // Monaco is loaded at runtime from jsDelivr (@monaco-editor/loader). The URL is
            // pinned to a version, so its files never change: cache them for offline use.
            // Files loaded before this SW controlled the page (first visit) are added
            // to the same cache by src/components/editor/monacoOfflineCache.ts.
            //
            // The page loads them as no-cors <script>s, which would be stored as opaque
            // responses. Under COEP the SW cannot read those back (Cache.match throws),
            // so the request fails and the editor never loads. Fetch them in cors mode
            // instead (jsDelivr sends Access-Control-Allow-Origin: *) and only keep 200s.
            // The cache name is versioned so the old, opaque-poisoned cache is never read.
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/npm\/monaco-editor@/,
            handler: "CacheFirst",
            options: {
              cacheName: "monaco-editor-v2",
              expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [200] },
              fetchOptions: { mode: "cors", credentials: "omit" },
            },
          },
          {
            // Scripts of the playgrounds the user opens. Their names carry a content
            // hash, so a cached copy never goes stale; old versions expire. Files loaded
            // before this SW controlled the page (first visit) are added to the same
            // cache by src/utils/warmAssetCache.ts.
            urlPattern: /\/assets\/[^/?]+\.js$/,
            handler: "CacheFirst",
            options: {
              cacheName: "playground-assets",
              // The copies added by warmAssetCache were requested with other headers than a
              // module import, so a `Vary: Origin` response would never match.
              matchOptions: { ignoreVary: true },
              expiration: {
                maxEntries: 150,
                maxAgeSeconds: 60 * 60 * 24 * 60,
                purgeOnQuotaError: true,
              },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // The sql.js and php-wasm binaries are large and only needed when SQL or PHP
            // runs, so they are not precached: cache them on first use instead. Their
            // file names carry a content hash, so a cached copy never goes stale.
            urlPattern: /\.wasm$/,
            handler: "CacheFirst",
            options: {
              cacheName: "wasm-runtimes",
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/(api|_)/],
      },
    }),
    // Bundle report only on demand (`pnpm analyze` or ANALYZE=true): a normal build must
    // not ship it, since it is public and would be precached for every user.
    ...(process.env.ANALYZE === "true" || process.env.npm_lifecycle_event === "analyze"
      ? [
          visualizer({
            open: process.env.npm_lifecycle_event === "analyze",
            gzipSize: true,
            brotliSize: true,
            filename: "dist/stats.html",
          }) as never,
        ]
      : []),
  ],
  server: {
    headers: CROSS_ORIGIN_ISOLATION_HEADERS,
  },
  preview: {
    headers: CROSS_ORIGIN_ISOLATION_HEADERS,
  },
  resolve: {
    alias: {
      "ini": path.resolve(__dirname, "./src/shims/ini.js"),
      // pnpm strict mode doesn't hoist transitive deps — alias to .pnpm path directly
      "@php-wasm/universal": path.resolve(
        __dirname,
        "./node_modules/.pnpm/@php-wasm+universal@3.1.66/node_modules/@php-wasm/universal"
      ),
      "@": path.resolve(__dirname, "./src"),
      "@/components": path.resolve(__dirname, "./src/components"),
      "@/services": path.resolve(__dirname, "./src/services"),
      "@/hooks": path.resolve(__dirname, "./src/hooks"),
      "@/types": path.resolve(__dirname, "./src/types"),
      "@/utils": path.resolve(__dirname, "./src/utils"),
      "@/playgrounds": path.resolve(__dirname, "./src/playgrounds"),
    },
  },
  define: {
    // Polyfill for php-parser and other Node.js-dependent libraries
    "process.env.NODE_ENV": JSON.stringify(mode === "production" ? "production" : "development"),
    "process.argv": "[]",
    "process.platform": JSON.stringify("browser"),
    "process.version": JSON.stringify(""),
  },
  // .dat = php-wasm ICU data (binary); treat as asset so Rollup doesn't parse it as JS
  assetsInclude: ["**/*.wasm", "**/*.dat"],
  optimizeDeps: {
    exclude: ["@php-wasm/web", "@php-wasm/universal", "@php-wasm/web-7-4"],
  },
  worker: {
    format: "es",
  },
  build: {
    target: "esnext",
    rollupOptions: {
      external: [
        // php-wasm is bundled and served same-origin (see phpWasmAssets plugin).
        // Only the synthetic emscripten "env" import stays external.
        "env",
      ],
      output: {
        manualChunks: (id) => {
          if (id.includes("@monaco-editor/react")) return "monaco";
          if (id.includes("node_modules/react-router")) return "router";
          if (
            id.includes("node_modules/i18next") ||
            id.includes("node_modules/react-i18next") ||
            id.includes("node_modules/i18next-browser-languagedetector")
          )
            return "i18n";
          if (
            id.includes("node_modules/sql-formatter") ||
            id.includes("node_modules/sql.js")
          )
            return "sql";
          if (id.includes("node_modules/react") || id.includes("node_modules/scheduler"))
            return "vendor";
        },
      },
    },
  },
}));
