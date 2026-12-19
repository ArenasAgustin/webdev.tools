// Decides, at build time (vite.config.ts), which scripts every visitor downloads for
// offline use. The rest is cached by the service worker when a playground is opened.

export interface BuildChunk {
  fileName: string;
  isEntry: boolean;
  isDynamicEntry: boolean;
  facadeModuleId: string | null;
  imports: string[];
  dynamicImports: string[];
  size: number;
}

/** Most code (uncompressed bytes) a playground may add and still be precached. */
const LIGHT_PLAYGROUND_BYTES = 30_000;
const PLAYGROUNDS_PATH = "/src/playgrounds/";
/** Tiny, and loaded only when code runs: precached so Run works offline after a visit. */
const RUNNER_WORKER = "assets/jsExecWorker-";

/** The app shell (entry and its static imports) plus the light, self-contained playgrounds. */
export function getPrecachedChunks(chunks: BuildChunk[]): Set<string> {
  const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
  const withImports = (fileName: string, found = new Set<string>()): Set<string> => {
    const chunk = byName.get(fileName);
    if (!chunk || found.has(fileName)) return found;
    found.add(fileName);
    chunk.imports.forEach((name) => withImports(name, found));
    return found;
  };

  const shell = new Set<string>();
  chunks.filter((chunk) => chunk.isEntry).forEach((chunk) => withImports(chunk.fileName, shell));

  const precached = new Set(shell);
  for (const chunk of chunks) {
    if (!chunk.isDynamicEntry || !chunk.facadeModuleId?.includes(PLAYGROUNDS_PATH)) continue;
    const added = [...withImports(chunk.fileName)].filter((name) => !shell.has(name));
    const details = added.flatMap((name) => byName.get(name) ?? []);
    const size = details.reduce((total, item) => total + item.size, 0);
    // Dynamic imports mean it needs more code later (editor, formatters, runtimes).
    const selfContained = details.every((item) => item.dynamicImports.length === 0);
    if (selfContained && size <= LIGHT_PLAYGROUND_BYTES) {
      added.forEach((name) => precached.add(name));
    }
  }
  return precached;
}

/** Whether a file matched by Workbox's globPatterns stays in the precache. */
export function isPrecached(url: string, chunks: Set<string>): boolean {
  if (!/^assets\/.+\.js$/.test(url)) return true;
  return chunks.has(url) || url.startsWith(RUNNER_WORKER);
}
