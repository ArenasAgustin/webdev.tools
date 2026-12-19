import type { JsonError } from "@/types/common";
import type { IndentStyle } from "@/types/format";
import type { SassDialect } from "@/types/sass";
import type { WorkerPayloadBase, WorkerRequest, WorkerResponse } from "@/services/worker/types";

export type SassWorkerPayload =
  | ({ action: "compile"; dialect: SassDialect } & WorkerPayloadBase)
  | ({ action: "minify"; dialect: SassDialect } & WorkerPayloadBase)
  | ({ action: "format"; dialect: SassDialect; indentSize: IndentStyle } & WorkerPayloadBase);

export type SassWorkerRequest = WorkerRequest<SassWorkerPayload>;

export type SassWorkerResponse = WorkerResponse<JsonError>;
