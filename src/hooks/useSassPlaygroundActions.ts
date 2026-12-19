import { useCallback, useState } from "react";
import { useGenericPlaygroundActions } from "./useGenericPlaygroundActions";
import type { ToastApi } from "./usePlaygroundActions";
import { translate } from "@/i18n/translate";
import { sassFileSettings, getSassExample } from "@/playgrounds/sass/sass.config";
import { compileSassAsync, formatSassAsync, minifySassAsync } from "@/services/sass/worker";
import type { JsonError, Result } from "@/types/common";
import type { SassDialect, SassFormatConfig, SassMinifyConfig } from "@/types/sass";
import { createTransformHandler } from "@/utils/createTransformHandler";

async function unwrap(result: Promise<Result<string, JsonError>>): Promise<string> {
  const settled = await result;
  if (!settled.ok) throw new Error(settled.error.message);
  return settled.value;
}

export interface UseSassPlaygroundActionsProps {
  dialect: SassDialect;
  input: string;
  setInput: (value: string) => void;
  output: string;
  setOutput: (value: string) => void;
  setError: (error: string | null) => void;
  inputTooLarge?: boolean;
  inputTooLargeMessage?: string;
  formatConfig: SassFormatConfig;
  minifyConfig: SassMinifyConfig;
  toast?: ToastApi;
}

export function useSassPlaygroundActions({ dialect, ...params }: UseSassPlaygroundActionsProps) {
  const { input, output, setOutput, setError } = params;
  const fileConfig = sassFileSettings[dialect];

  // Format keeps the source language, while Compile and Minify output CSS: remember the
  // last formatted text to name its download accordingly.
  const [formatted, setFormatted] = useState<string | null>(null);

  const generic = useGenericPlaygroundActions({
    ...params,
    exampleContent: getSassExample(dialect),
    fileConfig,
    formatRunner: useCallback(
      async (source: string, config: SassFormatConfig) => {
        const value = await unwrap(formatSassAsync(source, dialect, config.indentSize));
        setFormatted(value);
        return value;
      },
      [dialect],
    ),
    minifyRunner: useCallback(
      (source: string) => unwrap(minifySassAsync(source, dialect)),
      [dialect],
    ),
  });
  const { runTransformAction, baseActions } = generic;

  const handleExecute = useCallback(() => {
    createTransformHandler({
      runTransformAction,
      run: () => unwrap(compileSassAsync(input, dialect)),
      setOutput,
      setError,
      successMessage: translate("messages.sass.compiled", { language: fileConfig.language }),
      errorMessage: translate("services.sass.compileError"),
    });
  }, [runTransformAction, input, dialect, setOutput, setError, fileConfig]);

  const handleDownloadOutput = useCallback(() => {
    const fileName = output === formatted ? fileConfig.formattedFileName : fileConfig.outputFileName;
    baseActions.handleDownload({
      content: output,
      fileName,
      mimeType: fileConfig.mimeType,
      successMessage: translate("messages.downloadedAs", { fileName }),
      validate: () => (!output ? translate("messages.noOutputToDownload") : null),
    });
  }, [baseActions, output, formatted, fileConfig]);

  return { ...generic, handleExecute, handleDownloadOutput };
}
