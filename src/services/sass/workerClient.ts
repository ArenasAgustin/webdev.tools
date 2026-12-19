import type { SassWorkerPayload, SassWorkerResponse } from "@/services/sass/worker.types";
import { createWorkerAdapter } from "@/services/worker/adapter";

export const sassWorkerAdapter = createWorkerAdapter<SassWorkerPayload, SassWorkerResponse>({
  workerFactory: () =>
    new Worker(new URL("../../workers/sassWorker.ts", import.meta.url), { type: "module" }),
  idPrefix: "sass-worker",
});
