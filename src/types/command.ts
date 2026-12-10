import type { IconName } from "@/components/common/Icon";
import type { ShortcutId } from "@/utils/shortcuts";

export type CommandGroup = "actions" | "tools" | "app";

export interface Command {
  /** Globally unique and DOM-safe, prefixed per group: "tool:json", "action:format". */
  id: string;
  group: CommandGroup;
  /** Already translated. */
  label: string;
  keywords?: readonly string[];
  icon?: IconName;
  /** Display hint only; rendered through formatShortcut. */
  shortcut?: ShortcutId;
  disabled?: boolean;
  run: () => void;
}

export interface CommandSection {
  group: CommandGroup;
  commands: Command[];
}
