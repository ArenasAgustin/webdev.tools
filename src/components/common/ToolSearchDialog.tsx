import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal } from "@/components/common/Modal";
import { cn } from "@/utils/cn";
import { filterTools, type ToolSearchItem } from "@/utils/filterTools";

export interface ToolSearchDialogItem extends ToolSearchItem {
  /** FontAwesome class string, e.g. "fas fa-code" */
  icon?: string;
}

interface ToolSearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  items: readonly ToolSearchDialogItem[];
  onSelect: (id: string) => void;
}

/** Command-palette style tool picker: a combobox over a listbox, built on Modal. */
export function ToolSearchDialog({ isOpen, onClose, items, onSelect }: ToolSearchDialogProps) {
  const { t } = useTranslation();
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  // Reset when the dialog opens (adjust state during render instead of an effect).
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
    }
  }

  // Modal's focus trap focuses its first control (the close button); the search
  // input must win. This effect runs after Modal's own effects.
  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const results = filterTools(items, query);
  const optionId = (id: string) => `${listboxId}-${id}`;
  const active = results[Math.min(activeIndex, results.length - 1)];

  const move = (next: number) => {
    if (results.length === 0) return;
    setActiveIndex((next + results.length) % results.length);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        move(activeIndex + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        move(activeIndex - 1);
        break;
      case "Home":
        event.preventDefault();
        move(0);
        break;
      case "End":
        event.preventDefault();
        move(results.length - 1);
        break;
      case "Enter":
        event.preventDefault();
        if (active) onSelect(active.id);
        break;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("search.dialogTitle")}
      icon="magnifying-glass"
      maxWidth="max-w-lg"
    >
      <label htmlFor={`${listboxId}-input`} className="sr-only">
        {t("search.inputLabel")}
      </label>
      <input
        id={`${listboxId}-input`}
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={results.length > 0}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={active ? optionId(active.id) : undefined}
        autoComplete="off"
        value={query}
        placeholder={t("search.placeholder")}
        onChange={(e) => {
          setQuery(e.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
        className="min-h-target w-full rounded border border-line-strong bg-surface-sunken px-3 font-sans text-body text-text placeholder:text-text-subtle"
      />

      <ul
        id={listboxId}
        role="listbox"
        aria-label={t("search.resultsLabel")}
        className="mt-md"
        hidden={results.length === 0}
      >
        {results.map((item) => {
          const isActive = item.id === active?.id;
          return (
            <li
              key={item.id}
              id={optionId(item.id)}
              role="option"
              aria-selected={isActive}
              onClick={() => onSelect(item.id)}
              onMouseMove={() => setActiveIndex(results.indexOf(item))}
              className={cn(
                "flex min-h-target cursor-pointer items-center gap-3 border-b border-line px-md text-action",
                isActive ? "bg-primary font-bold text-on-primary" : "text-text",
              )}
            >
              {item.icon ? <i className={item.icon} aria-hidden="true"></i> : null}
              {item.name}
            </li>
          );
        })}
      </ul>

      {results.length === 0 ? (
        <p role="status" className="mt-md text-body text-text-muted">
          {t("search.noResults", { query: query.trim() })}
        </p>
      ) : null}
    </Modal>
  );
}
