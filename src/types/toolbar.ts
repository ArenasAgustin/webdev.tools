/**
 * Toolbar action types and configurations
 * Generic model for toolbar actions across all playgrounds
 */

import type { ShortcutId } from "@/utils/shortcuts";
import type { IconName } from "@/components/common/Icon";

/**
 * Available button variants for toolbar actions. Exactly one `primary` per view; `danger` only for destructive actions.
 */
export type ToolbarButtonVariant = "primary" | "secondary" | "danger";

/** Canonical click handler signature for toolbar actions */
export type ToolbarActionHandler = () => void;

/**
 * Icon identifier (see the Icon component)
 */
export type ToolbarIconName = IconName;

/**
 * Generic toolbar action model
 * Standard contract for all toolbar actions across playgrounds
 */
export interface ToolbarAction {
  /** Unique identifier for the action (optional, defaults to label) */
  id?: string;
  /** Keyboard shortcut shown next to the action (id into SHORTCUT_KEYS) */
  shortcut?: ShortcutId;
  /** Display label for the button */
  label: string;
  /** Icon name (FontAwesome, e.g., "play", "indent", "trash") */
  icon: ToolbarIconName;
  /** Visual variant/color scheme for the button */
  variant: ToolbarButtonVariant;
  /** Action handler executed on click */
  onClick: ToolbarActionHandler;
  /** Optional tooltip text (defaults to label) */
  tooltip?: string;
  /** Whether the action is currently disabled */
  disabled?: boolean;
  /** Optional loading state for async operations */
  loading?: boolean;
}

/**
 * Toolbar configuration for generic playgrounds
 */
export interface ToolbarConfig {
  /** Optional title for the toolbar section */
  title?: string;
  /** List of toolbar actions */
  actions: readonly ToolbarAction[];
  /** Optional handler to open configuration modal */
  onOpenConfig?: ToolbarActionHandler;
  /** Title for the config button */
  configButtonTitle?: string;
  /** Optional handler to open the keyboard shortcuts modal */
  onOpenShortcuts?: ToolbarActionHandler;
  /** Optional handler to open the diff viewer modal */
  onOpenDiff?: ToolbarActionHandler;
}

// Note: createToolbarAction and createToolbarActions were removed -
// not used anywhere in the codebase
