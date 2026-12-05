import { useTranslation } from "react-i18next";
import { cn } from "@/utils/cn";
import { formatShortcut, SHORTCUT_KEYS, type ShortcutId } from "@/utils/shortcuts";
import type { ToolbarAction } from "@/types/toolbar";

export interface ActionListItem {
  id: string;
  label: string;
  /** FontAwesome icon name without the "fa-" prefix */
  icon: string;
  onClick: () => void;
  shortcut?: ShortcutId;
  tooltip?: string;
}

interface ActionListProps {
  actions: readonly ToolbarAction[];
  /** Extra rows rendered after the actions (shortcuts, diff, configuration). */
  secondaryItems?: readonly ActionListItem[];
  ariaLabel: string;
}

const rowBase =
  "flex h-row min-h-target w-full items-center justify-between gap-3 px-sm text-left font-sans text-action transition-colors disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Tool actions as a list of 44px rows with the keyboard shortcut on the right.
 * Vertical from 1024px; below that, a horizontally scrollable row.
 */
export function ActionList({ actions, secondaryItems = [], ariaLabel }: ActionListProps) {
  const { t } = useTranslation();

  const kbd = (shortcut: ShortcutId | undefined) =>
    shortcut ? (
      <kbd className="hidden shrink-0 sm:inline">{formatShortcut(shortcut, t)}</kbd>
    ) : null;

  return (
    <ul
      aria-label={ariaLabel}
      className="flex snap-x overflow-x-auto scrollbar-thin border-y border-line lg:flex-col lg:overflow-visible"
    >
      {actions.map((action) => (
        <li
          key={action.id ?? action.label}
          className="shrink-0 snap-start border-r border-line lg:border-b lg:border-r-0 lg:last:border-b-0"
        >
          <button
            type="button"
            onClick={action.onClick}
            disabled={action.disabled}
            title={action.tooltip ?? action.label}
            aria-label={action.tooltip ?? action.label}
            aria-busy={action.loading ? true : undefined}
            aria-keyshortcuts={action.shortcut ? SHORTCUT_KEYS[action.shortcut].aria : undefined}
            data-variant={action.variant}
            className={cn(
              rowBase,
              action.variant === "primary" &&
                "bg-primary font-bold text-on-primary hover:opacity-90",
              action.variant === "secondary" && "text-text hover:bg-surface",
              action.variant === "danger" && "text-danger hover:bg-surface",
            )}
          >
            <span className="flex min-w-0 items-center gap-2 leading-tight">
              <i
                className={
                  action.loading ? "fas fa-fw fa-spinner fa-spin" : `fas fa-fw fa-${action.icon}`
                }
                aria-hidden="true"
              ></i>
              {action.label}
            </span>
            {kbd(action.shortcut)}
          </button>
        </li>
      ))}
      {secondaryItems.map((item) => (
        <li
          key={item.id}
          className="shrink-0 snap-start border-r border-line lg:border-b lg:border-r-0 lg:last:border-b-0"
        >
          <button
            type="button"
            onClick={item.onClick}
            title={item.tooltip ?? item.label}
            aria-label={item.tooltip ?? item.label}
            aria-keyshortcuts={item.shortcut ? SHORTCUT_KEYS[item.shortcut].aria : undefined}
            data-variant="secondary"
            className={cn(rowBase, "text-text-muted hover:bg-surface hover:text-text")}
          >
            <span className="flex min-w-0 items-center gap-2 leading-tight">
              <i className={`fas fa-fw fa-${item.icon}`} aria-hidden="true"></i>
              {item.label}
            </span>
            {kbd(item.shortcut)}
          </button>
        </li>
      ))}
    </ul>
  );
}
