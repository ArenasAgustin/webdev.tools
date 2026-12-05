/**
 * Single source for the keyboard shortcuts shown in the UI (ActionList rows,
 * ShortcutsModal) and exposed through aria-keyshortcuts. The key bindings themselves live in
 * useKeyboardShortcuts / useToolSearchShortcut; shortcuts.test.ts dispatches every `aria`
 * combo to catch drift between what is displayed and what is bound.
 */
export type ShortcutId =
  | "format"
  | "minify"
  | "clean"
  | "execute"
  | "copyOutput"
  | "clearInput"
  | "openConfig"
  | "openShortcuts"
  | "openDiff"
  | "search";

export interface ShortcutDefinition {
  /** Keys as displayed, one entry per key. */
  readonly keys: readonly string[];
  /** Same combo in aria-keyshortcuts syntax. */
  readonly aria: string;
}

/** Display token that is replaced by the translated Backspace key name at render time. */
const BACKSPACE = "Backspace";

export const SHORTCUT_KEYS: Readonly<Record<ShortcutId, ShortcutDefinition>> = {
  format: { keys: ["Ctrl/⌘", "Shift", "F"], aria: "Control+Shift+F" },
  minify: { keys: ["Alt/⌥", "Shift", "M"], aria: "Alt+Shift+M" },
  clean: { keys: ["Ctrl/⌘", "Shift", "L"], aria: "Control+Shift+L" },
  execute: { keys: ["Ctrl/⌘", "Shift", "Enter"], aria: "Control+Shift+Enter" },
  copyOutput: { keys: ["Ctrl/⌘", "Shift", "C"], aria: "Control+Shift+C" },
  clearInput: { keys: ["Ctrl/⌘", "Shift", BACKSPACE], aria: "Control+Shift+Backspace" },
  openConfig: { keys: ["Ctrl/⌘", ","], aria: "Control+," },
  openShortcuts: { keys: ["Ctrl/⌘", "'"], aria: "Control+'" },
  openDiff: { keys: ["Ctrl/⌘", "Shift", "D"], aria: "Control+Shift+D" },
  search: { keys: ["Ctrl/⌘", "K"], aria: "Control+K" },
};

type Translate = (key: string) => string;

/** Keys of a shortcut with the Backspace label translated. */
export function localizedShortcutKeys(id: ShortcutId, t: Translate): string[] {
  return SHORTCUT_KEYS[id].keys.map((key) => (key === BACKSPACE ? t("shortcuts.backspaceKey") : key));
}

/** Human-readable combo, e.g. "Ctrl/⌘+Shift+F". */
export function formatShortcut(id: ShortcutId, t: Translate): string {
  return localizedShortcutKeys(id, t).join("+");
}
