import type { JsonError, Result } from "@/types/common";
import type { IndentStyle } from "@/types/format";
import type { SassDialect } from "@/types/sass";
import type { SassWorkerPayload } from "@/services/sass/worker.types";
import { sassWorkerAdapter } from "@/services/sass/workerClient";
import { executeWorkerOperation } from "@/services/worker/runtime";
import { serviceMessage } from "@/services/serviceMessage";

/** Bounds endless loops (`@while true`) while leaving time to download the compiler. */
export const SASS_TIMEOUT_MS = 30_000;

const SASS_LOAD_ERROR = serviceMessage("services.sass.loadError");

const runSassOperation = (
  payload: SassWorkerPayload,
  runSync: () => Promise<Result<string, string>>,
) =>
  executeWorkerOperation({
    input: payload.input,
    payload,
    // Always in the worker, whatever the size: a loop in the source must never freeze
    // the page, and the Sass compiler alone takes a while to parse.
    thresholdBytes: 0,
    runWorker: async (request: SassWorkerPayload) => {
      const response = await sassWorkerAdapter.run(request, { timeoutMs: SASS_TIMEOUT_MS });
      // A worker remembers a failed import: start a fresh one so a retry can succeed.
      if (!response.ok && response.error?.message === SASS_LOAD_ERROR) sassWorkerAdapter.terminate();
      return response;
    },
    runSync: async (): Promise<Result<string, JsonError>> => {
      const result = await runSync();
      return result.ok ? result : { ok: false, error: { message: result.error } };
    },
    toError: (message): JsonError => ({ message }),
  });

export const compileSassAsync = (input: string, dialect: SassDialect) =>
  runSassOperation({ action: "compile", input, dialect }, async () =>
    (await import("@/services/sass/transform")).compileSass(input, dialect),
  );

export const minifySassAsync = (input: string, dialect: SassDialect) =>
  runSassOperation({ action: "minify", input, dialect }, async () =>
    (await import("@/services/sass/transform")).minifySass(input, dialect),
  );

export const formatSassAsync = (input: string, dialect: SassDialect, indentSize: IndentStyle) =>
  runSassOperation({ action: "format", input, dialect, indentSize }, async () =>
    (await import("@/services/sass/transform")).formatSass(input, dialect, indentSize),
  );
