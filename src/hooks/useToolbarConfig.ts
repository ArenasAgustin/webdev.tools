import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { ToolbarAction, ToolbarConfig } from "@/types/toolbar";

export interface UseToolbarConfigParams<M extends string, TFormat, TMinify> {
  mode: M;
  handleFormat: () => void;
  handleMinify?: () => void;
  formatConfig: TFormat;
  setFormatConfig: (config: TFormat) => void;
  minifyConfig: TMinify;
  setMinifyConfig: (config: TMinify) => void;
  modal: { isOpen: boolean; setIsOpen: (open: boolean) => void };
  /** Execute action handler (JS) — prepended before Format */
  handleExecute?: () => void;
  /** i18n key that names the execute action */
  executeLabelKey?: string;
  /** Disables and shows spinner on all transform buttons while an operation is running */
  isProcessing?: boolean;
  /** Handler to open the keyboard shortcuts modal */
  onOpenShortcuts?: () => void;
  /** Handler to open the diff viewer modal */
  onOpenDiff?: () => void;
}

interface CleanParams<TClean> {
  handleClean: () => void;
  cleanConfig: TClean;
  setCleanConfig: (config: TClean) => void;
}

interface ToolbarConfigBase<M extends string, TFormat, TMinify> {
  mode: M;
  format: TFormat;
  onFormatChange: (config: TFormat) => void;
  minify: TMinify;
  onMinifyChange: (config: TMinify) => void;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/**
 * Hook that builds memoized toolbar tools and config for playgrounds.
 * Centralizes the common Format + Minify actions and config modal pattern,
 * with support for extra actions (Execute in JS, Clean in JSON).
 */
// Overload: with clean config (JSON)
export function useToolbarConfig<M extends string, TFormat, TMinify, TClean>(
  params: UseToolbarConfigParams<M, TFormat, TMinify> & CleanParams<TClean>,
): {
  readonly toolbarTools: ToolbarConfig;
  readonly toolbarConfig: ToolbarConfigBase<M, TFormat, TMinify> & {
    clean: TClean;
    onCleanChange: (config: TClean) => void;
  };
};
// Overload: without clean config (CSS, HTML, JS)
export function useToolbarConfig<M extends string, TFormat, TMinify>(
  params: UseToolbarConfigParams<M, TFormat, TMinify>,
): {
  readonly toolbarTools: ToolbarConfig;
  readonly toolbarConfig: ToolbarConfigBase<M, TFormat, TMinify>;
};
// Implementation
export function useToolbarConfig<M extends string, TFormat, TMinify, TClean = undefined>({
  mode,
  handleFormat,
  handleMinify,
  formatConfig,
  setFormatConfig,
  minifyConfig,
  setMinifyConfig,
  modal,
  handleExecute,
  executeLabelKey = "actions.execute",
  handleClean,
  cleanConfig,
  setCleanConfig,
  isProcessing = false,
  onOpenShortcuts,
  onOpenDiff,
}: UseToolbarConfigParams<M, TFormat, TMinify> & Partial<CleanParams<TClean>>) {
  const { t } = useTranslation();
  const toolbarTools = useMemo<ToolbarConfig>(() => {
    const actions: ToolbarAction[] = [];
    if (handleExecute) {
      actions.push({
        id: "execute",
        shortcut: "execute",
        label: t(executeLabelKey),
        icon: "play",
        variant: "primary",
        onClick: handleExecute,
        disabled: isProcessing,
        loading: isProcessing,
      });
    }
    // One primary per view: Execute when the playground has it, otherwise Format.
    actions.push({
      id: "format",
      shortcut: "format",
      label: t("common.format"),
      icon: "indent",
      variant: handleExecute ? "secondary" : "primary",
      onClick: handleFormat,
      disabled: isProcessing,
      loading: isProcessing,
    });
    if (handleMinify) {
      actions.push({
        id: "minify",
        shortcut: "minify",
        label: t("common.minify"),
        icon: "minimize",
        variant: "secondary",
        onClick: handleMinify,
        disabled: isProcessing,
        loading: isProcessing,
      });
    }
    if (handleClean) {
      actions.push({
        id: "clean",
        shortcut: "clean",
        label: t("actions.cleanEmpty"),
        icon: "clean",
        variant: "secondary",
        onClick: handleClean,
        disabled: isProcessing,
        loading: isProcessing,
      });
    }
    return {
      actions,
      configButtonTitle: t("actions.configure"),
      onOpenShortcuts,
      onOpenDiff,
    };
  }, [
    t,
    handleFormat,
    handleMinify,
    handleExecute,
    executeLabelKey,
    handleClean,
    isProcessing,
    onOpenShortcuts,
    onOpenDiff,
  ]);

  const toolbarConfig = useMemo(() => {
    const base = {
      mode,
      format: formatConfig,
      onFormatChange: setFormatConfig,
      minify: minifyConfig,
      onMinifyChange: setMinifyConfig,
      isOpen: modal.isOpen,
      onOpenChange: modal.setIsOpen,
    };
    if (cleanConfig !== undefined && setCleanConfig) {
      return { ...base, clean: cleanConfig, onCleanChange: setCleanConfig };
    }
    return base;
  }, [
    mode,
    formatConfig,
    setFormatConfig,
    minifyConfig,
    setMinifyConfig,
    modal.isOpen,
    modal.setIsOpen,
    cleanConfig,
    setCleanConfig,
  ]);

  return { toolbarTools, toolbarConfig } as const;
}
