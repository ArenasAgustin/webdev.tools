import { useState, useRef, useEffect, useCallback, useId } from "react";
import { cn } from "@/utils/cn";
import { Icon } from "@/components/common/Icon";

interface SearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  noResultsLabel?: string;
  className?: string;
  /** id of the visible label; the trigger is then named "<label> <value>" */
  labelId?: string;
}

/**
 * Button that opens a filterable listbox. The search box is the combobox
 * (ARIA 1.2 pattern): focus stays in it while ArrowUp/ArrowDown move the active
 * option (aria-activedescendant), Enter selects it and Escape closes the list.
 */
export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = "Search...",
  noResultsLabel = "No results",
  className,
  labelId,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();
  const valueId = useId();
  const optionId = (index: number) => `${listboxId}-option-${index}`;

  const filtered = search
    ? options.filter((o) => o.toLowerCase().includes(search.toLowerCase()))
    : options;
  const hasActive = filtered.length > 0;
  const active = Math.min(activeIndex, filtered.length - 1);
  const activeId = hasActive ? optionId(active) : undefined;

  const close = useCallback(() => {
    setOpen(false);
    setSearch("");
  }, []);

  const handleSelect = useCallback(
    (option: string) => {
      onChange(option);
      close();
      triggerRef.current?.focus();
    },
    [onChange, close],
  );

  const handleToggle = useCallback(() => {
    if (open) {
      close();
      return;
    }
    setActiveIndex(Math.max(0, options.indexOf(value)));
    setOpen(true);
  }, [open, close, options, value]);

  const handleSearchChange = useCallback((next: string) => {
    setSearch(next);
    setActiveIndex(0);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setActiveIndex(Math.min(active + 1, filtered.length - 1));
          break;
        case "ArrowUp":
          e.preventDefault();
          setActiveIndex(Math.max(active - 1, 0));
          break;
        case "Home":
          e.preventDefault();
          setActiveIndex(0);
          break;
        case "End":
          e.preventDefault();
          setActiveIndex(Math.max(filtered.length - 1, 0));
          break;
        case "Enter":
          e.preventDefault();
          if (hasActive) handleSelect(filtered[active]);
          break;
        case "Escape":
          e.preventDefault();
          close();
          triggerRef.current?.focus();
          break;
        case "Tab":
          close();
          break;
      }
    },
    [active, filtered, hasActive, handleSelect, close],
  );

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, close]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Keep the active option visible while moving through a long list.
  useEffect(() => {
    if (!open || !activeId) return;
    const element = listRef.current?.querySelector(`[id="${activeId}"]`);
    element?.scrollIntoView?.({ block: "nearest" });
  }, [open, activeId]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-labelledby={labelId ? `${labelId} ${valueId}` : undefined}
        className="bg-surface-sunken border border-line-strong rounded px-3 min-h-target text-text text-body flex items-center gap-2 min-w-[220px] cursor-pointer"
      >
        <span id={valueId} className="flex-1 text-left truncate">
          {value}
        </span>
        <Icon
          name="chevron-down"
          className={cn("text-label transition-transform duration-150", open && "rotate-180")}
        />
      </button>

      {open && (
        <div className="absolute top-full mt-1 left-0 z-50 w-72 bg-surface border border-line-strong rounded overflow-hidden">
          <div className="p-2 border-b border-line">
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={activeId}
              aria-label={placeholder}
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="w-full bg-surface-sunken border border-line-strong rounded px-2 min-h-target text-text text-body placeholder:text-text-subtle"
            />
          </div>
          <ul ref={listRef} id={listboxId} className="max-h-60 overflow-y-auto py-1" role="listbox">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-body text-text-subtle">{noResultsLabel}</li>
            ) : (
              filtered.map((option, index) => (
                <li
                  key={option}
                  id={optionId(index)}
                  role="option"
                  aria-selected={option === value}
                  onClick={() => handleSelect(option)}
                  onMouseMove={() => {
                    if (index !== active) setActiveIndex(index);
                  }}
                  className={cn(
                    "w-full text-left px-3 min-h-target flex items-center text-body cursor-pointer transition-colors",
                    option === value ? "text-text font-bold" : "text-text-muted",
                    index === active ? "bg-background" : option === value && "bg-surface-sunken",
                  )}
                >
                  {option}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
