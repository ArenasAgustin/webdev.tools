import { compileSass, formatSass, minifySass } from "@/services/sass/transform";
import type { Result } from "@/types/common";
import type { SassWorkerRequest, SassWorkerResponse } from "@/services/sass/worker.types";

const ctx = self as unknown as {
  postMessage: (message: SassWorkerResponse) => void;
  onmessage: (event: MessageEvent<SassWorkerRequest>) => void;
};

function runAction(request: SassWorkerRequest): Promise<Result<string, string>> {
  switch (request.action) {
    case "compile":
      return compileSass(request.input, request.dialect);
    case "minify":
      return minifySass(request.input, request.dialect);
    case "format":
      return formatSass(request.input, request.dialect, request.indentSize);
    default: {
      const action = (request as { action?: unknown }).action;
      return Promise.resolve({ ok: false, error: `Unsupported worker action: ${String(action)}` });
    }
  }
}

ctx.onmessage = ({ data }: MessageEvent<SassWorkerRequest>) => {
  void runAction(data)
    .catch((error: unknown): Result<string, string> => ({
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    }))
    .then((result) => {
      ctx.postMessage(
        result.ok
          ? { id: data.id, ok: true, value: result.value }
          : { id: data.id, ok: false, error: { message: result.error } },
      );
    });
};

export {};
