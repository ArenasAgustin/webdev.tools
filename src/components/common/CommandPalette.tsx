import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal } from "@/components/common/Modal";
import { Icon } from "@/components/common/Icon";
import type { Command, CommandGroup } from "@/types/command";
import { cn } from "@/utils/cn";
import { filterCommands, flattenSections } from "@/utils/filterCommands";
import { formatShortcut } from "@/utils/shortcuts";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  commands: readonly Command[];
  /** Section order; commands whose group is absent are not listed. */
  groupOrder: readonly CommandGroup[];
  onRun: (command: Command) => void;
}

/** Index of the first enabled command, or -1 when there is none. */
function firstEnabled(list: readonly Command[]): number {
  return list.findIndex((c) => !c.disabled);
}

/** Index of the last enabled command, or -1 when there is none. */
function lastEnabled(list: readonly Command[]): number {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (!list[i].disabled) return i;
  }
  return -1;
}

/** Index of the first enabled command for a query (0 when none, so the clamp stays valid). */
function initialIndex(commands: readonly Command[], query: string, order: readonly CommandGroup[]) {
  return Math.max(firstEnabled(flattenSections(filterCommands(commands, query, order))), 0);
}

/** Command palette: a combobox over a grouped listbox, built on Modal. */
export function CommandPalette({
  isOpen,
  onClose,
  commands,
  groupOrder,
  onRun,
}: CommandPaletteProps) {
  const { t } = useTranslation();
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(() => initialIndex(commands, "", groupOrder));

  const sections = filterCommands(commands, query, groupOrder);
  const flat = flattenSections(sections);

  // Reset when the dialog opens (adjust state during render instead of an effect).
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setQuery("");
      setActiveIndex(initialIndex(commands, "", groupOrder));
    }
  }

  // Modal's focus trap focuses its first control (the close button); the search
  // input must win. This effect runs after Modal's own effects.
  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const optionId = (id: string) => `${listboxId}-${id}`;
  const clamped = Math.min(activeIndex, flat.length - 1);
  const candidate = flat[clamped];
  const active = candidate && !candidate.disabled ? candidate : undefined;

  /** Steps from `from` in `direction`, wrapping and skipping disabled commands. */
  const step = (from: number, direction: 1 | -1) => {
    for (let i = 1; i <= flat.length; i += 1) {
      const index = (from + direction * i + flat.length * i) % flat.length;
      if (!flat[index].disabled) return index;
    }
    return from;
  };

  const goTo = (index: number) => {
    if (index >= 0) setActiveIndex(index);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (flat.length > 0) goTo(step(clamped, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        if (flat.length > 0) goTo(step(clamped, -1));
        break;
      case "Home":
        event.preventDefault();
        goTo(firstEnabled(flat));
        break;
      case "End":
        event.preventDefault();
        goTo(lastEnabled(flat));
        break;
      case "Enter":
        event.preventDefault();
        if (active) onRun(active);
        break;
    }
  };

  const renderOption = (command: Command) => {
    const isActive = command.id === active?.id;
    return (
      <div
        key={command.id}
        id={optionId(command.id)}
        role="option"
        aria-selected={isActive}
        aria-disabled={command.disabled ? true : undefined}
        onClick={() => {
          if (!command.disabled) onRun(command);
        }}
        onMouseMove={() => {
          if (!command.disabled) setActiveIndex(flat.indexOf(command));
        }}
        className={cn(
          "flex min-h-target items-center gap-3 border-b border-line px-md text-action",
          command.disabled ? "cursor-not-allowed text-text-subtle" : "cursor-pointer",
          isActive ? "bg-primary font-bold text-on-primary" : !command.disabled && "text-text",
        )}
      >
        {command.icon ? <Icon name={command.icon} className="w-4" /> : null}
        <span>{command.label}</span>
        {command.shortcut ? (
          <kbd aria-hidden="true" className="ml-auto font-mono text-label">
            {formatShortcut(command.shortcut, t)}
          </kbd>
        ) : null}
      </div>
    );
  };

  const showHeadings = sections.length >= 2;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("search.dialogTitle")}
      icon="search"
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
        aria-expanded={flat.length > 0}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={active ? optionId(active.id) : undefined}
        autoComplete="off"
        value={query}
        placeholder={t("search.placeholder")}
        onChange={(e) => {
          setQuery(e.target.value);
          setActiveIndex(initialIndex(commands, e.target.value, groupOrder));
        }}
        onKeyDown={handleKeyDown}
        className="min-h-target w-full rounded border border-line-strong bg-surface-sunken px-3 font-sans text-body text-text placeholder:text-text-subtle"
      />

      <div
        id={listboxId}
        role="listbox"
        aria-label={t("search.resultsLabel")}
        className="mt-md"
        hidden={flat.length === 0}
      >
        {showHeadings
          ? sections.map((section) => {
              const headingId = `${listboxId}-group-${section.group}`;
              return (
                <div key={section.group} role="group" aria-labelledby={headingId}>
                  <div
                    id={headingId}
                    role="presentation"
                    className="px-md pb-1 pt-md font-mono text-label uppercase text-text-subtle"
                  >
                    {t(`palette.groups.${section.group}`)}
                  </div>
                  {section.commands.map(renderOption)}
                </div>
              );
            })
          : flat.map(renderOption)}
      </div>

      {flat.length === 0 ? (
        <p role="status" className="mt-md text-body text-text-muted">
          {t("search.noResults", { query: query.trim() })}
        </p>
      ) : null}
    </Modal>
  );
}
