import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRegisterCommands } from "@/hooks/useRegisterCommands";
import type { Command } from "@/types/command";
import type { ShortcutId } from "@/utils/shortcuts";

type Handler = () => void;

export interface PlaygroundCommandsParams {
  /** Registry source key; one playground, one source. */
  sourceId: string;
  /** i18n key that names the execute action */
  executeLabelKey?: string;
  onFormat: Handler;
  onMinify?: Handler;
  onClean?: Handler;
  onExecute?: Handler;
  onCopyOutput?: Handler;
  onClearInput?: Handler;
  onOpenDiff?: Handler;
  onOpenConfig?: Handler;
  onOpenShortcuts?: Handler;
  /** Transform actions are disabled while an operation is running (matches the toolbar). */
  isProcessing?: boolean;
  /** Copy output is disabled while there is nothing to copy (the editor hides its button). */
  hasOutput?: boolean;
}

type HandlerKey =
  | "onFormat"
  | "onMinify"
  | "onClean"
  | "onExecute"
  | "onCopyOutput"
  | "onClearInput"
  | "onOpenDiff"
  | "onOpenConfig"
  | "onOpenShortcuts";

/**
 * Publishes the playground's actions to the command palette. Only handlers the
 * playground provides are registered. Descriptors are rebuilt only when their
 * inputs (language, which handlers exist, isProcessing) change; `run` always calls
 * the latest handler through a ref, so unstable handler identities never re-publish.
 */
export function usePlaygroundCommands(params: PlaygroundCommandsParams): void {
  const { t } = useTranslation();
  const {
    sourceId,
    executeLabelKey = "actions.execute",
    isProcessing = false,
    hasOutput = true,
  } = params;

  // Latest handlers, read only when a command runs (never during render).
  const [latest] = useState(() => ({ handlers: params }));
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- latest-handler holder, written after commit
    latest.handlers = params;
  });

  const has = (key: HandlerKey) => params[key] !== undefined;
  const hasMinify = has("onMinify");
  const hasClean = has("onClean");
  const hasExecute = has("onExecute");
  const hasCopy = has("onCopyOutput");
  const hasClear = has("onClearInput");
  const hasDiff = has("onOpenDiff");
  const hasConfig = has("onOpenConfig");
  const hasShortcuts = has("onOpenShortcuts");

  const commands = useMemo<readonly Command[]>(() => {
    const call = (key: HandlerKey) => () => latest.handlers[key]?.();
    const list: Command[] = [];
    const action = (
      id: string,
      label: string,
      key: HandlerKey,
      icon: Command["icon"],
      shortcut: ShortcutId,
      disabled = false,
    ) =>
      list.push({
        id: `action:${id}`,
        group: "actions",
        label,
        icon,
        shortcut,
        disabled,
        run: call(key),
      });

    if (hasExecute)
      action("execute", t(executeLabelKey), "onExecute", "play", "execute", isProcessing);
    action("format", t("common.format"), "onFormat", "indent", "format", isProcessing);
    if (hasMinify)
      action("minify", t("common.minify"), "onMinify", "minimize", "minify", isProcessing);
    if (hasClean)
      action("clean", t("actions.cleanEmpty"), "onClean", "clean", "clean", isProcessing);
    if (hasCopy)
      action(
        "copy-output",
        t("actions.copyResult"),
        "onCopyOutput",
        "copy",
        "copyOutput",
        !hasOutput,
      );
    if (hasClear)
      action("clear-input", t("actions.clearInput"), "onClearInput", "trash", "clearInput");
    if (hasDiff)
      action("diff", t("actions.viewDifferences"), "onOpenDiff", "code-compare", "openDiff");
    if (hasConfig) {
      list.push({
        id: "app:config",
        group: "app",
        label: t("shortcuts.openConfig"),
        icon: "settings",
        shortcut: "openConfig",
        run: call("onOpenConfig"),
      });
    }
    if (hasShortcuts) {
      list.push({
        id: "app:shortcuts",
        group: "app",
        label: t("actions.viewShortcuts"),
        icon: "keyboard",
        shortcut: "openShortcuts",
        run: call("onOpenShortcuts"),
      });
    }
    return list;
  }, [
    t,
    executeLabelKey,
    isProcessing,
    hasOutput,
    hasExecute,
    hasMinify,
    hasClean,
    hasCopy,
    hasClear,
    hasDiff,
    hasConfig,
    hasShortcuts,
    latest,
  ]);

  useRegisterCommands(sourceId, commands);
}
