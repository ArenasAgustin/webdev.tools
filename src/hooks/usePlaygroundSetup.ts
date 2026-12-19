import { useState, useMemo } from "react";
import { useModalState } from "@/hooks/useModalState";
import { useToast } from "@/hooks/useToast";
import { usePlaygroundInputLifecycle } from "@/hooks/usePlaygroundInputLifecycle";
import { useMergedConfigState } from "@/hooks/useMergedConfigState";
import { usePlaygroundShortcuts } from "@/hooks/usePlaygroundShortcuts";
import { usePlaygroundCommands } from "@/hooks/usePlaygroundCommands";
import { useIdleCallback } from "@/hooks/useIdleCallback";
import { useToolbarConfig } from "@/hooks/useToolbarConfig";
import { MAX_INPUT_LABEL } from "@/utils/constants/limits";
import { translate } from "@/i18n/translate";
import type { PlaygroundConfig } from "@/types/playground";

export interface PlaygroundSetupConfig<TFormat extends object, TMinify extends object> {
  playgroundConfig: PlaygroundConfig;
  loadToolsConfig: () => { format?: Partial<TFormat>; minify?: Partial<TMinify> } | null;
  loadLastInput: () => string | null;
  saveLastInput: (value: string) => void;
  defaultFormatConfig: TFormat;
  defaultMinifyConfig: TMinify;
  preload: () => void;
  /** If provided, the setup uses this modal state instead of creating its own */
  configModal?: ReturnType<typeof useModalState>;
}

export function usePlaygroundSetup<TFormat extends object, TMinify extends object>({
  playgroundConfig,
  loadToolsConfig,
  loadLastInput,
  saveLastInput,
  defaultFormatConfig,
  defaultMinifyConfig,
  preload,
  configModal: externalConfigModal,
}: PlaygroundSetupConfig<TFormat, TMinify>) {
  const savedConfig = useMemo(() => loadToolsConfig(), [loadToolsConfig]);
  const [input, setInput] = useState(() => {
    const saved = loadLastInput();
    // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- empty string must fall through to example
    return saved || playgroundConfig.example;
  });
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [formatConfig, setFormatConfig] = useMergedConfigState<TFormat>(
    defaultFormatConfig,
    savedConfig?.format,
  );
  const [minifyConfig, setMinifyConfig] = useMergedConfigState<TMinify>(
    defaultMinifyConfig,
    savedConfig?.minify,
  );

  const ownConfigModal = useModalState();
  const configModal = externalConfigModal ?? ownConfigModal;
  const toast = useToast();

  const { debouncedInput, inputTooLarge, inputWarning } = usePlaygroundInputLifecycle({
    input,
    saveInput: saveLastInput,
    toast,
  });

  useIdleCallback(preload, { timeout: 2000 });

  return {
    input,
    setInput,
    output,
    setOutput,
    error,
    setError,
    formatConfig,
    setFormatConfig,
    minifyConfig,
    setMinifyConfig,
    configModal,
    toast,
    debouncedInput,
    inputTooLarge,
    inputTooLargeMessage: translate("messages.inputOverLimit", { limit: MAX_INPUT_LABEL }),
    inputWarning,
  };
}

interface PlaygroundToolbarBase<M extends string, TFormat, TMinify> {
  handleFormat: () => void;
  handleMinify?: () => void;
  handleCopyOutput: () => void;
  handleClearInput: () => void;
  handleExecute?: () => void;
  /** i18n key that names the execute action ("actions.execute" by default) */
  executeLabelKey?: string;
  configModal: ReturnType<typeof useModalState>;
  mode: M;
  formatConfig: TFormat;
  setFormatConfig: (config: TFormat) => void;
  minifyConfig: TMinify;
  setMinifyConfig: (config: TMinify) => void;
  /** Disables and shows spinner on all transform buttons while an operation is running */
  isProcessing?: boolean;
  /** Handler to open the keyboard shortcuts modal */
  onOpenShortcuts?: () => void;
  /** Handler to open the diff viewer modal */
  onOpenDiff?: () => void;
  /** Whether there is output to copy; disables the palette's copy command when false */
  hasOutput?: boolean;
}

interface PlaygroundToolbarWithClean<
  M extends string,
  TFormat,
  TMinify,
  TClean,
> extends PlaygroundToolbarBase<M, TFormat, TMinify> {
  handleClean: () => void;
  cleanConfig: TClean;
  setCleanConfig: (config: TClean) => void;
}

// Overload: with clean config (JSON)
export function usePlaygroundToolbar<
  M extends string,
  TFormat extends object,
  TMinify extends object,
  TClean,
>(
  params: PlaygroundToolbarWithClean<M, TFormat, TMinify, TClean>,
): ReturnType<typeof useToolbarConfig<M, TFormat, TMinify, TClean>>;
// Overload: without clean config (CSS, HTML, JS)
export function usePlaygroundToolbar<
  M extends string,
  TFormat extends object,
  TMinify extends object,
>(
  params: PlaygroundToolbarBase<M, TFormat, TMinify>,
): ReturnType<typeof useToolbarConfig<M, TFormat, TMinify>>;
// Implementation
export function usePlaygroundToolbar<
  M extends string,
  TFormat extends object,
  TMinify extends object,
  TClean = undefined,
>({
  handleFormat,
  handleMinify,
  handleCopyOutput,
  handleClearInput,
  handleExecute,
  executeLabelKey,
  configModal,
  mode,
  formatConfig,
  setFormatConfig,
  minifyConfig,
  setMinifyConfig,
  isProcessing,
  onOpenShortcuts,
  onOpenDiff,
  hasOutput,
  ...cleanParams
}: PlaygroundToolbarBase<M, TFormat, TMinify> &
  Partial<
    Omit<
      PlaygroundToolbarWithClean<M, TFormat, TMinify, TClean>,
      keyof PlaygroundToolbarBase<M, TFormat, TMinify>
    >
  >) {
  const handleClean = (cleanParams as { handleClean?: () => void }).handleClean;

  usePlaygroundShortcuts({
    onFormat: handleFormat,
    onMinify: handleMinify ?? undefined,
    onClean: handleClean,
    onCopyOutput: handleCopyOutput,
    onClearInput: handleClearInput,
    onOpenConfig: configModal.open,
    onOpenShortcuts,
    onOpenDiff,
    onExecute: handleExecute,
  });

  usePlaygroundCommands({
    sourceId: mode,
    executeLabelKey,
    onFormat: handleFormat,
    onMinify: handleMinify,
    onClean: handleClean,
    onExecute: handleExecute,
    onCopyOutput: handleCopyOutput,
    onClearInput: handleClearInput,
    onOpenDiff,
    onOpenConfig: configModal.open,
    onOpenShortcuts,
    isProcessing,
    hasOutput,
  });

  const toolbarParams = {
    mode,
    handleFormat,
    handleMinify,
    handleExecute,
    executeLabelKey,
    formatConfig,
    setFormatConfig,
    minifyConfig,
    setMinifyConfig,
    modal: configModal,
    isProcessing,
    onOpenShortcuts,
    onOpenDiff,
    ...(handleClean
      ? {
          handleClean,
          cleanConfig: (cleanParams as { cleanConfig: TClean }).cleanConfig,
          setCleanConfig: (cleanParams as { setCleanConfig: (c: TClean) => void }).setCleanConfig,
        }
      : {}),
  };

  // TypeScript cannot verify that conditional toolbarParams match useToolbarConfig overloads.
  // The overloads handle both clean/non-clean cases at compile time, this cast is safe.
  return useToolbarConfig(toolbarParams as Parameters<typeof useToolbarConfig>[0]);
}
