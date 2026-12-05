import { type ReactNode, memo, useState, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Panel } from "@/components/layout/Panel";
import { LazyCodeEditor } from "@/components/editor/LazyCodeEditor";
import { ExpandedEditorModal } from "@/components/editor/ExpandedEditorModal";
import { ExpandedDiffModal } from "@/components/editor/ExpandedDiffModal";
import { InputActions } from "@/components/editor/InputActions";
import { OutputActions } from "@/components/editor/OutputActions";
import { Button } from "@/components/common/Button";
import { EditorFooter } from "@/components/common/EditorFooter";
import { EditorTabBar } from "@/components/editor/EditorTabBar";
import { useTextStats } from "@/hooks/useTextStats";
import { useExpandedEditor, type UseExpandedEditorReturn } from "@/hooks/useExpandedEditor";
import { cn } from "@/utils/cn";

interface GenericEditorsProps {
  input: string;
  output: string;
  error: string | null;
  validationState: {
    isValid: boolean;
    error: { message: string } | null;
  };
  inputWarning?: string | null;
  language: string;
  inputTitle: string;
  /** Label above the input editor, e.g. "A — Input"; defaults to inputTitle */
  inputLabel?: string;
  /** Label above the output editor, e.g. "B — Output · Format"; defaults to the expanded title */
  outputLabel?: string;
  inputPlaceholder: string;
  outputPlaceholder?: string;
  /** Hint shown in the empty output panel; defaults to the generic one */
  outputIdleLabel?: string;
  waitingLabel: string;
  validLabel: string;
  invalidLabel: string;
  onInputChange: (value: string) => void;
  onClearInput: () => void;
  onLoadExample: () => void;
  onCopyOutput: () => void;
  onDownloadInput: () => void;
  onDownloadOutput: () => void;
  isProcessing?: boolean;
  onUseOutputAsInput?: () => void;
  onUseInputAsOutput?: () => void;
  extraOutputActions?: ReactNode;
  /** When provided, renders the diff modal (open state controlled externally) */
  diffModal?: { isOpen: boolean; close: () => void };
  /** When provided, uses this expanded-editor state instead of internal state */
  editorState?: UseExpandedEditorReturn;
  /** Handler for file import via button or drag & drop */
  onImportFile?: (file: File) => void;
  /** Accepted file extensions for the hidden file input (e.g. ".json" or ".js,.ts") */
  acceptExtensions?: string;
  /** FontAwesome icon class for the idle output state (e.g. "fab fa-php") */
  outputIcon?: string;
  /**
   * When true, the output is the result of executing code (not a size
   * transformation), so the input/output size comparison percentage is hidden.
   */
  outputFromExecution?: boolean;
  outputPanel?: (props: {
    input: string;
    output: string;
    error: string | null;
    isProcessing: boolean;
    outputStats: { lines: number; characters: number; bytes: number };
    comparisonBytes: number;
    expandOutput: () => void;
    onCopyOutput: () => void;
    onDownloadOutput: () => void;
    onUseOutputAsInput?: () => void;
  }) => ReactNode;
}

export const GenericEditors = memo(function GenericEditors({
  input,
  output,
  error,
  validationState,
  inputWarning,
  language,
  inputTitle,
  inputLabel,
  outputLabel,
  inputPlaceholder,
  outputPlaceholder: outputPlaceholderProp,
  outputIdleLabel,
  waitingLabel,
  validLabel,
  invalidLabel,
  onInputChange,
  onClearInput,
  onLoadExample,
  onCopyOutput,
  onDownloadInput,
  onDownloadOutput,
  isProcessing,
  onUseOutputAsInput,
  onUseInputAsOutput,
  extraOutputActions,
  diffModal,
  editorState,
  outputPanel,
  outputIcon,
  onImportFile,
  acceptExtensions,
  outputFromExecution = false,
}: GenericEditorsProps) {
  const { t } = useTranslation();
  const outputPlaceholder = outputPlaceholderProp ?? t("editor.outputPlaceholder");
  const ownEditor = useExpandedEditor();
  const editor = editorState ?? ownEditor;
  const inputStats = useTextStats(input);
  const outputStats = useTextStats(output);
  const [isDragOver, setIsDragOver] = useState(false);
  const [activeTab, setActiveTab] = useState<"input" | "output">("input");
  const prevOutputRef = useRef(output);

  // Auto-switch to output tab on first result (empty → non-empty transition only).
  useEffect(() => {
    const prev = prevOutputRef.current;
    prevOutputRef.current = output;
    if (prev === "" && output !== "") {
      setActiveTab("output");
    }
  }, [output]);

  const dragHandlers = useMemo(
    () =>
      onImportFile
        ? {
            onDragOver: (e: React.DragEvent) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragOver(true);
            },
            onDragLeave: (e: React.DragEvent) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragOver(false);
            },
            onDrop: (e: React.DragEvent) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragOver(false);
              const file = e.dataTransfer.files[0];
              if (file) onImportFile(file);
            },
          }
        : {},
    [onImportFile],
  );

  const inputFooter = (
    <EditorFooter
      variant="input"
      value={input}
      validationState={validationState}
      warning={inputWarning}
      waitingLabel={waitingLabel}
      validLabel={validLabel}
      invalidLabel={invalidLabel}
      stats={inputStats}
    />
  );

  // Execution output isn't a size transformation of the input, so the
  // comparison percentage is meaningless — pass 0 to hide it (Stats only
  // shows the percentage when comparisonBytes > 0).
  const comparisonBytes = outputFromExecution ? 0 : inputStats.bytes;

  const outputFooter = (
    <EditorFooter
      variant="output"
      value={output}
      error={error}
      isProcessing={isProcessing}
      stats={outputStats}
      comparisonBytes={comparisonBytes}
    />
  );

  const outputActions = (onExpand: () => void) => (
    <>
      <OutputActions
        onCopyOutput={onCopyOutput}
        onDownloadOutput={onDownloadOutput}
        onExpand={onExpand}
        onUseOutputAsInput={onUseOutputAsInput}
      />
      {extraOutputActions}
    </>
  );

  const defaultOutputPanel = (
    <Panel
      title={outputLabel ?? t("editor.expandedTitle")}
      icon="terminal"
      editor="output"
      actions={output ? outputActions(() => editor.expand("output")) : undefined}
      footer={outputFooter}
    >
      {output ? (
        <LazyCodeEditor
          value={output}
          language={language}
          readOnly={true}
          placeholder={outputPlaceholder}
        />
      ) : (
        <div className="flex h-full min-h-[220px] items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-text-subtle">
            <i className={`${outputIcon ?? "fas fa-terminal"} text-2xl`} aria-hidden="true" />
            <span className="text-body">{outputIdleLabel ?? t("editor.outputIdle")}</span>
          </div>
        </div>
      )}
    </Panel>
  );

  return (
    <>
      {diffModal?.isOpen && (
        <ExpandedDiffModal
          original={input}
          modified={output}
          language={language}
          onClose={diffModal.close}
          actions={
            <Button
              variant="secondary"
              onClick={diffModal.close}
              aria-label={t("editor.closeDiff")}
            >
              <i className="fas fa-times" aria-hidden="true"></i>
            </Button>
          }
        />
      )}

      {editor.isExpanded("input") && (
        <ExpandedEditorModal
          title={inputTitle}
          icon="code"
          onClose={editor.collapse}
          actions={
            <InputActions
              onClearInput={onClearInput}
              onLoadExample={onLoadExample}
              onDownloadInput={onDownloadInput}
              onExpand={editor.collapse}
              onUseInputAsOutput={onUseInputAsOutput}
              onImportFile={onImportFile}
              acceptExtensions={acceptExtensions}
            />
          }
          footer={inputFooter}
          value={input}
          language={language}
          onChange={onInputChange}
        />
      )}

      {editor.isExpanded("output") && (
        <ExpandedEditorModal
          title={t("editor.expandedTitle")}
          icon="terminal"
          onClose={editor.collapse}
          actions={outputActions(editor.collapse)}
          footer={outputFooter}
          value={output}
          language={language}
          readOnly={true}
        />
      )}

      <EditorTabBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        inputLabel={t("editor.input")}
        outputLabel={t("editor.output")}
      />

      {/* The page provides the main landmark */}
      <div className="grid flex-1 min-h-0 min-w-0 grid-cols-1 gap-md sm:grid-rows-2 xl:grid-cols-2 xl:grid-rows-1">
        <div
          id="panel-input"
          className={cn(activeTab !== "input" && "hidden", "sm:block", "h-full")}
        >
          <Panel
            title={inputLabel ?? inputTitle}
            icon="code"
            editor="input"
            actions={
              <InputActions
                onClearInput={onClearInput}
                onLoadExample={onLoadExample}
                onDownloadInput={onDownloadInput}
                onExpand={() => editor.expand("input")}
                onUseInputAsOutput={onUseInputAsOutput}
                onImportFile={onImportFile}
                acceptExtensions={acceptExtensions}
              />
            }
            footer={inputFooter}
          >
            <div className="relative h-full" {...dragHandlers}>
              <LazyCodeEditor
                value={input}
                language={language}
                onChange={onInputChange}
                placeholder={inputPlaceholder}
              />
              {isDragOver && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface/80 border-2 border-dashed border-primary rounded pointer-events-none">
                  <span className="text-primary font-bold text-body">
                    {t("editor.dropFileHere")}
                  </span>
                </div>
              )}
            </div>
          </Panel>
        </div>

        <div
          id="panel-output"
          className={cn(activeTab !== "output" && "hidden", "sm:block", "h-full")}
        >
          {outputPanel
            ? outputPanel({
                input,
                output,
                error,
                isProcessing: isProcessing ?? false,
                outputStats,
                comparisonBytes,
                expandOutput: () => editor.expand("output"),
                onCopyOutput,
                onDownloadOutput,
                onUseOutputAsInput,
              })
            : defaultOutputPanel}
        </div>
      </div>
    </>
  );
});
