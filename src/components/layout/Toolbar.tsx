import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ConfigModal } from "@/components/common/ConfigModal";
import { ShortcutsModal } from "@/components/common/ShortcutsModal";
import { ActionList, type ActionListItem } from "@/components/layout/ActionList";
import type { ModalState } from "@/hooks/useModalState";
import type { JsonFormatConfig, JsonMinifyConfig, JsonCleanConfig } from "@/types/json";
import type { JsFormatConfig, JsMinifyConfig, JsCleanConfig } from "@/types/js";
import type { HtmlFormatConfig, HtmlMinifyConfig, HtmlCleanConfig } from "@/types/html";
import type { CssFormatConfig, CssMinifyConfig, CssCleanConfig } from "@/types/css";
import type { PhpFormatConfig } from "@/types/php";
import type { SqlFormatConfig, SqlMinifyConfig } from "@/types/sql";
import type { SassFormatConfig, SassMinifyConfig } from "@/types/sass";
import type { ToolbarConfig } from "@/types/toolbar";

export interface ToolbarProps {
  variant: "generic";
  tools: ToolbarConfig;
  extraContent?: React.ReactNode;
  /** State for the keyboard shortcuts modal */
  shortcuts?: ModalState;
  /** Indicates if the current content is minified */
  isMinified?: boolean;
  config?:
    | {
        mode: "json";
        format: JsonFormatConfig;
        onFormatChange: (config: JsonFormatConfig) => void;
        minify: JsonMinifyConfig;
        onMinifyChange: (config: JsonMinifyConfig) => void;
        clean: JsonCleanConfig;
        onCleanChange: (config: JsonCleanConfig) => void;
        isOpen?: boolean;
        onOpenChange?: (isOpen: boolean) => void;
      }
    | {
        mode: "js";
        format: JsFormatConfig;
        onFormatChange: (config: JsFormatConfig) => void;
        minify: JsMinifyConfig;
        onMinifyChange: (config: JsMinifyConfig) => void;
        clean: JsCleanConfig;
        onCleanChange: (config: JsCleanConfig) => void;
        isOpen?: boolean;
        onOpenChange?: (isOpen: boolean) => void;
      }
    | {
        mode: "html";
        format: HtmlFormatConfig;
        onFormatChange: (config: HtmlFormatConfig) => void;
        minify: HtmlMinifyConfig;
        onMinifyChange: (config: HtmlMinifyConfig) => void;
        clean: HtmlCleanConfig;
        onCleanChange: (config: HtmlCleanConfig) => void;
        isOpen?: boolean;
        onOpenChange?: (isOpen: boolean) => void;
      }
    | {
        mode: "css";
        format: CssFormatConfig;
        onFormatChange: (config: CssFormatConfig) => void;
        minify: CssMinifyConfig;
        onMinifyChange: (config: CssMinifyConfig) => void;
        clean: CssCleanConfig;
        onCleanChange: (config: CssCleanConfig) => void;
        isOpen?: boolean;
        onOpenChange?: (isOpen: boolean) => void;
      }
    | {
        mode: "php";
        format: PhpFormatConfig;
        onFormatChange: (config: PhpFormatConfig) => void;
        minify: { autoCopy?: boolean };
        onMinifyChange: (config: { autoCopy?: boolean }) => void;
        isOpen?: boolean;
        onOpenChange?: (isOpen: boolean) => void;
      }
    | {
        mode: "sql";
        format: SqlFormatConfig;
        onFormatChange: (config: SqlFormatConfig) => void;
        minify: SqlMinifyConfig;
        onMinifyChange: (config: SqlMinifyConfig) => void;
        isOpen?: boolean;
        onOpenChange?: (isOpen: boolean) => void;
      }
    | {
        mode: "sass";
        format: SassFormatConfig;
        onFormatChange: (config: SassFormatConfig) => void;
        minify: SassMinifyConfig;
        onMinifyChange: (config: SassMinifyConfig) => void;
        isOpen?: boolean;
        onOpenChange?: (isOpen: boolean) => void;
      };
}

export function Toolbar(props: ToolbarProps) {
  const { t } = useTranslation();
  const [openModal, setOpenModal] = useState<"config" | null>(null);
  const hasClean = !!props.config?.mode;
  const executeAction = props.tools.actions.find((action) => action.id === "execute");

  const toolsTitle = props.tools.title ?? t("toolbar.title");
  const genericConfig = props.config;
  const showGenericConfig = genericConfig
    ? (genericConfig.isOpen ?? openModal === "config")
    : false;
  const setShowGenericConfigState = (isOpen: boolean) => {
    if (!genericConfig) {
      props.tools.onOpenConfig?.();
      return;
    }

    if (genericConfig.onOpenChange) {
      genericConfig.onOpenChange(isOpen);
    } else {
      setOpenModal(isOpen ? "config" : null);
    }
  };

  const secondaryItems: ActionListItem[] = [];
  if (props.tools.onOpenDiff) {
    secondaryItems.push({
      id: "diff",
      label: t("actions.viewDifferences"),
      icon: "code-compare",
      onClick: props.tools.onOpenDiff,
      shortcut: "openDiff",
    });
  }
  if (props.tools.onOpenConfig ?? genericConfig) {
    const configLabel = props.tools.configButtonTitle ?? t("actions.configure");
    secondaryItems.push({
      id: "config",
      label: configLabel,
      icon: "settings",
      onClick: () => setShowGenericConfigState(true),
      shortcut: "openConfig",
    });
  }
  if (props.tools.onOpenShortcuts) {
    secondaryItems.push({
      id: "shortcuts",
      label: t("actions.viewShortcuts"),
      icon: "keyboard",
      onClick: props.tools.onOpenShortcuts,
      shortcut: "openShortcuts",
    });
  }

  return (
    <>
      <section aria-label={toolsTitle} className="min-w-0 shrink-0">
        <ActionList
          actions={props.tools.actions}
          secondaryItems={secondaryItems}
          ariaLabel={t("toolbar.actionsLabel")}
        />
        {props.extraContent != null ? <div className="mt-md">{props.extraContent}</div> : null}
      </section>

      {genericConfig?.mode === "json" && (
        <ConfigModal
          isOpen={showGenericConfig}
          onClose={() => setShowGenericConfigState(false)}
          formatConfig={genericConfig.format}
          onFormatConfigChange={genericConfig.onFormatChange}
          minifyConfig={genericConfig.minify}
          onMinifyConfigChange={genericConfig.onMinifyChange}
          cleanConfig={genericConfig.clean}
          onCleanConfigChange={genericConfig.onCleanChange}
        />
      )}

      {genericConfig?.mode === "js" && (
        <ConfigModal
          mode="js"
          isOpen={showGenericConfig}
          onClose={() => setShowGenericConfigState(false)}
          formatConfig={genericConfig.format}
          onFormatConfigChange={genericConfig.onFormatChange}
          minifyConfig={genericConfig.minify}
          onMinifyConfigChange={genericConfig.onMinifyChange}
          cleanConfig={genericConfig.clean}
          onCleanConfigChange={genericConfig.onCleanChange}
        />
      )}

      {genericConfig?.mode === "html" && (
        <ConfigModal
          mode="html"
          isOpen={showGenericConfig}
          onClose={() => setShowGenericConfigState(false)}
          formatConfig={genericConfig.format}
          onFormatConfigChange={genericConfig.onFormatChange}
          minifyConfig={genericConfig.minify}
          onMinifyConfigChange={genericConfig.onMinifyChange}
          cleanConfig={genericConfig.clean}
          onCleanConfigChange={genericConfig.onCleanChange}
        />
      )}

      {genericConfig?.mode === "css" && (
        <ConfigModal
          mode="css"
          isOpen={showGenericConfig}
          onClose={() => setShowGenericConfigState(false)}
          formatConfig={genericConfig.format}
          onFormatConfigChange={genericConfig.onFormatChange}
          minifyConfig={genericConfig.minify}
          onMinifyConfigChange={genericConfig.onMinifyChange}
          cleanConfig={genericConfig.clean}
          onCleanConfigChange={genericConfig.onCleanChange}
        />
      )}

      {genericConfig?.mode === "php" && (
        <ConfigModal
          mode="php"
          isOpen={showGenericConfig}
          onClose={() => setShowGenericConfigState(false)}
          formatConfig={genericConfig.format}
          onFormatConfigChange={genericConfig.onFormatChange}
        />
      )}

      {genericConfig?.mode === "sql" && (
        <ConfigModal
          mode="sql"
          isOpen={showGenericConfig}
          onClose={() => setShowGenericConfigState(false)}
          formatConfig={genericConfig.format}
          onFormatConfigChange={genericConfig.onFormatChange}
          minifyConfig={genericConfig.minify}
          onMinifyConfigChange={genericConfig.onMinifyChange}
        />
      )}

      {genericConfig?.mode === "sass" && (
        <ConfigModal
          mode="sass"
          isOpen={showGenericConfig}
          onClose={() => setShowGenericConfigState(false)}
          formatConfig={genericConfig.format}
          onFormatConfigChange={genericConfig.onFormatChange}
          minifyConfig={genericConfig.minify}
          onMinifyConfigChange={genericConfig.onMinifyChange}
        />
      )}

      {props.shortcuts && (
        <ShortcutsModal
          isOpen={props.shortcuts.isOpen}
          onClose={props.shortcuts.close}
          hasClean={hasClean}
          hasExecute={executeAction !== undefined}
          executeLabel={executeAction?.label}
        />
      )}
    </>
  );
}
