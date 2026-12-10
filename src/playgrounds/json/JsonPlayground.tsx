import { useState, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { GenericPlayground } from "../GenericPlayground";
import { jsonEngine } from "../engines/json.engine";
import { TipsModal } from "@/components/common/TipsModal";
import { JsonPathHistoryModal } from "@/components/common/JsonPathHistoryModal";
import { Button } from "@/components/common/Button";
import { getJsonPathTips, getJsonPathQuickExamples } from "./jsonPathTips";
import { useJsonPathHistory } from "@/hooks/useJsonPathHistory";
import { Icon } from "@/components/common/Icon";
import { useRegisterCommands } from "@/hooks/useRegisterCommands";
import type { Command } from "@/types/command";

/**
 * JSON Playground - Uses GenericPlayground with JSONPath features
 */
export function JsonPlayground() {
  const { t } = useTranslation();
  const [jsonPathExpression, setJsonPathExpression] = useState("");
  const [jsonPathModal, setJsonPathModal] = useState<"tips" | "history" | null>(null);
  const jsonPathHistory = useJsonPathHistory();

  const handleShowTips = useCallback(() => setJsonPathModal("tips"), []);
  const handleShowHistory = useCallback(() => setJsonPathModal("history"), []);
  const handleCloseJsonPathModal = useCallback(() => setJsonPathModal(null), []);

  // Published to the Ctrl K palette; only this playground offers the filter tips.
  const tipsCommands = useMemo<readonly Command[]>(
    () => [
      {
        id: "app:tips",
        group: "app",
        label: t("json.filterTips"),
        icon: "lightbulb",
        run: handleShowTips,
      },
    ],
    [t, handleShowTips],
  );
  useRegisterCommands("json:tips", tipsCommands);

  const extraActionsParams = useMemo(
    () => ({
      jsonPathExpression,
      setJsonPathExpression,
      addToHistory: jsonPathHistory.addToHistory,
    }),
    [jsonPathExpression, jsonPathHistory.addToHistory],
  );

  const renderToolbarExtra = useCallback(
    ({ actions }: { actions: { handleApplyJsonPath?: () => void } }) => {
      return (
        <div>
          <h4 className="text-sm font-semibold text-text mb-3 flex items-center gap-2">
            <Icon name="filter" className="text-primary" /> {t("json.filterTitle")}
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={handleShowHistory}
                className="inline-flex items-center justify-center w-6 h-6 text-text-muted hover:text-primary transition-colors"
                title={t("json.filterHistory")}
                aria-label={t("json.filterHistory")}
              >
                <Icon name="history" />
              </button>
              <button
                type="button"
                onClick={handleShowTips}
                className="inline-flex items-center justify-center w-6 h-6 text-text-muted hover:text-primary transition-colors"
                title={t("json.filterTips")}
                aria-label={t("json.filterTips")}
              >
                <Icon name="help" />
              </button>
            </div>
          </h4>
          <div className="flex gap-2">
            <input
              type="text"
              value={jsonPathExpression}
              onChange={(e) => setJsonPathExpression(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") actions.handleApplyJsonPath?.();
              }}
              aria-label={t("json.filterExpression")}
              className="flex-1 px-3 py-2 bg-surface-sunken text-text rounded text-xs border border-line"
              placeholder={t("json.filterPlaceholder")}
            />
            <Button
              variant="secondary"
              size="md"
              onClick={actions.handleApplyJsonPath}
              aria-label={t("json.applyFilter")}
              title={t("json.applyFilter")}
            >
              <Icon name="search" />
            </Button>
          </div>
        </div>
      );
    },
    [jsonPathExpression, handleShowHistory, handleShowTips, t],
  );

  const renderModals = useCallback(() => {
    return [
      <TipsModal
        key="tips"
        isOpen={jsonPathModal === "tips"}
        title={t("json.tipsTitle")}
        icon="lightbulb"
        tips={getJsonPathTips()}
        quickExamples={getJsonPathQuickExamples()}
        onClose={handleCloseJsonPathModal}
        onTryExample={(code) => {
          setJsonPathExpression(code);
          setJsonPathModal(null);
        }}
      />,
      <JsonPathHistoryModal
        key="history"
        isOpen={jsonPathModal === "history"}
        history={jsonPathHistory.history}
        onClose={handleCloseJsonPathModal}
        onReuse={(expression) => {
          setJsonPathExpression(expression);
          setJsonPathModal(null);
        }}
        onDelete={jsonPathHistory.removeFromHistory}
        onClearAll={jsonPathHistory.clearHistory}
      />,
    ];
  }, [jsonPathModal, jsonPathHistory, handleCloseJsonPathModal, t]);

  return (
    <GenericPlayground
      engine={jsonEngine}
      extraActionsParams={extraActionsParams}
      renderToolbarExtra={renderToolbarExtra}
      renderModals={renderModals}
    />
  );
}
