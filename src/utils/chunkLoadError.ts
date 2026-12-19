const CHUNK_LOAD_ERROR =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed/i;

/** Whether `error` is a lazy chunk that could not be downloaded (Chrome, Firefox, Safari wording). */
export const isChunkLoadError = (error: Error | null): boolean =>
  CHUNK_LOAD_ERROR.test(error?.message ?? "");
