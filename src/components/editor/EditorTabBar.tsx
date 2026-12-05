import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/utils/cn";

interface EditorTabBarProps {
  activeTab: "input" | "output";
  onTabChange: (tab: "input" | "output") => void;
  inputLabel?: string;
  outputLabel?: string;
}

export function EditorTabBar({
  activeTab,
  onTabChange,
  inputLabel,
  outputLabel,
}: EditorTabBarProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLButtonElement>(null);
  const outputRef = useRef<HTMLButtonElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      onTabChange("output");
      outputRef.current?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      onTabChange("input");
      inputRef.current?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      onTabChange("input");
      inputRef.current?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      onTabChange("output");
      outputRef.current?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={t("editor.panelsLabel")}
      className="flex sm:hidden border-b border-line mb-2"
    >
      <button
        ref={inputRef}
        role="tab"
        aria-selected={activeTab === "input"}
        aria-controls="panel-input"
        type="button"
        onClick={() => onTabChange("input")}
        onKeyDown={handleKeyDown}
        className={cn(
          "flex-1 min-h-target text-body transition-colors",
          activeTab === "input"
            ? "border-b-2 border-primary text-text font-bold"
            : "text-text-muted hover:text-text",
        )}
      >
        {inputLabel ?? t("editor.input")}
      </button>
      <button
        ref={outputRef}
        role="tab"
        aria-selected={activeTab === "output"}
        aria-controls="panel-output"
        type="button"
        onClick={() => onTabChange("output")}
        onKeyDown={handleKeyDown}
        className={cn(
          "flex-1 min-h-target text-body transition-colors",
          activeTab === "output"
            ? "border-b-2 border-primary text-text font-bold"
            : "text-text-muted hover:text-text",
        )}
      >
        {outputLabel ?? t("editor.output")}
      </button>
    </div>
  );
}
