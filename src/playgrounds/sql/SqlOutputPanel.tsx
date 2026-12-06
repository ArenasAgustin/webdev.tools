import { useTranslation } from "react-i18next";
import { Panel } from "@/components/layout/Panel";
import { LazyCodeEditor } from "@/components/editor/LazyCodeEditor";
import { OutputActions } from "@/components/editor/OutputActions";
import { EditorFooter } from "@/components/common/EditorFooter";
import type { OutputPanelProps } from "../engines/types";
import { CELL_CAP, ROW_CAP } from "@/services/sql/worker.types";
import { SqlResetButton } from "./SqlResetButton";
import { Icon } from "@/components/common/Icon";

export interface SqlOutputPanelProps extends OutputPanelProps {
  actions?: {
    isExecuting?: boolean;
    isFirstRun?: boolean;
    handleReset?: () => void;
    [key: string]: unknown;
  };
}

/**
 * SQL output panel — four states:
 * - Loading: first run + executing → "Loading SQLite engine…"
 * - Error: error and no output → error banner
 * - Idle: no output, no error → placeholder hint
 * - Success: output present → Monaco read-only JSON viewer (with optional truncation banners,
 *   and the error of a failing statement above the rows of the statements before it)
 */
export function SqlOutputPanel(props: SqlOutputPanelProps) {
  const { t } = useTranslation();
  const {
    output,
    error,
    outputStats,
    comparisonBytes,
    expandOutput,
    onCopyOutput,
    onDownloadOutput,
    onUseOutputAsInput,
    actions,
  } = props;

  const isExecuting = actions?.isExecuting ?? false;
  const isFirstRun = actions?.isFirstRun ?? true;
  const resetButton = <SqlResetButton onReset={actions?.handleReset} />;

  // Loading state: first run and currently executing
  if (isFirstRun && isExecuting) {
    return (
      <Panel title={t("sql.result")} icon="terminal">
        <div
          className="flex h-full min-h-[220px] items-center justify-center"
          data-testid="sql-loading"
        >
          <div className="flex flex-col items-center gap-3 text-text-muted">
            <Icon name="spinner" className="text-2xl text-success" spin />
            <span>{t("sql.loading")}</span>
          </div>
        </div>
      </Panel>
    );
  }

  // Error state
  if (error && !output) {
    return (
      <Panel
        title={t("sql.executionError")}
        icon="warning"
        actions={
          <>
            {resetButton}
            <OutputActions
              onCopyOutput={onCopyOutput}
              onDownloadOutput={onDownloadOutput}
              onExpand={expandOutput}
              onUseOutputAsInput={onUseOutputAsInput}
            />
          </>
        }
        footer={
          <EditorFooter
            variant="output"
            value={error}
            error={error}
            isProcessing={false}
            stats={outputStats}
            comparisonBytes={comparisonBytes}
          />
        }
      >
        <div
          className="flex h-full min-h-[80px] flex-col gap-2 rounded border border-danger bg-surface p-4"
          data-testid="sql-error-banner"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-danger">
            <Icon name="warning" />
            <span>{t("sql.sqlError")}</span>
          </div>
          <pre className="whitespace-pre-wrap break-words text-sm text-danger">{error}</pre>
        </div>
      </Panel>
    );
  }

  // Idle state (no output, no error)
  if (!output) {
    return (
      <Panel title={t("sql.result")} icon="terminal" actions={resetButton}>
        <div className="flex h-full min-h-[220px] items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-text-muted">
            <Icon name="database" className="text-2xl" />
            <span className="text-sm">{t("editor.outputIdle")}</span>
          </div>
        </div>
      </Panel>
    );
  }

  // Success state — detect language from content
  let parsed: { truncated?: boolean; valuesTruncated?: boolean } | null;
  try {
    parsed = JSON.parse(output) as { truncated?: boolean; valuesTruncated?: boolean };
  } catch {
    parsed = null;
  }
  const isJsonOutput = parsed !== null;
  const isTruncated = parsed?.truncated === true;
  const hasCutValues = parsed?.valuesTruncated === true;

  return (
    <Panel
      title={t("sql.result")}
      icon="terminal"
      actions={
        <>
          {resetButton}
          <OutputActions
            onCopyOutput={onCopyOutput}
            onDownloadOutput={onDownloadOutput}
            onExpand={expandOutput}
            onUseOutputAsInput={onUseOutputAsInput}
          />
        </>
      }
      footer={
        <EditorFooter
          variant="output"
          value={output}
          error={null}
          isProcessing={false}
          stats={outputStats}
          comparisonBytes={comparisonBytes}
        />
      }
    >
      {error && (
        // A later statement failed: its error is shown above the rows of the statements that ran before it.
        <div
          className="flex flex-col gap-1 rounded border border-danger bg-surface px-3 py-2"
          data-testid="sql-error-banner"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-danger">
            <Icon name="warning" />
            <span>{t("sql.sqlError")}</span>
          </div>
          <pre className="whitespace-pre-wrap break-words text-sm text-danger">{error}</pre>
        </div>
      )}
      {isTruncated && (
        <div
          className="flex items-center gap-2 rounded border border-line-strong bg-surface px-3 py-2 text-sm text-code-literal"
          data-testid="sql-truncation-banner"
        >
          <Icon name="warning" />
          <span>{t("sql.truncated", { count: ROW_CAP })}</span>
        </div>
      )}
      {hasCutValues && (
        <div
          className="flex items-center gap-2 rounded border border-line-strong bg-surface px-3 py-2 text-sm text-code-literal"
          data-testid="sql-values-truncated-banner"
        >
          <Icon name="warning" />
          <span>{t("sql.valuesTruncated", { count: CELL_CAP })}</span>
        </div>
      )}
      <LazyCodeEditor
        value={output}
        language={isJsonOutput ? "json" : "sql"}
        readOnly={true}
        placeholder={t("editor.outputPlaceholder")}
      />
    </Panel>
  );
}
