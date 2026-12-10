import { createContext } from "react";
import type { Command } from "@/types/command";

export interface CommandRegistryActions {
  /** Registers (or replaces) the commands published by one source. */
  register: (sourceId: string, commands: readonly Command[]) => void;
  /** Removes every command published by one source. */
  unregister: (sourceId: string) => void;
}

const noop = (): void => {
  /* No provider mounted: registering is a harmless no-op. */
};

/**
 * Stable write side of the registry. Kept apart from the read side so registrants
 * (playgrounds) never re-render when the registry changes.
 */
export const CommandRegistryActionsContext = createContext<CommandRegistryActions>({
  register: noop,
  unregister: noop,
});

const EMPTY: readonly Command[] = [];

/** Read side: the flattened list of every registered command. */
export const RegisteredCommandsContext = createContext<readonly Command[]>(EMPTY);
