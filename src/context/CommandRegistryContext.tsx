import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { Command } from "@/types/command";
import {
  CommandRegistryActionsContext,
  RegisteredCommandsContext,
  type CommandRegistryActions,
} from "./commandRegistry.context";

type Registry = ReadonlyMap<string, readonly Command[]>;

export function CommandRegistryProvider({ children }: { children: ReactNode }) {
  const [registry, setRegistry] = useState<Registry>(() => new Map());

  const register = useCallback((sourceId: string, commands: readonly Command[]) => {
    setRegistry((prev) => new Map(prev).set(sourceId, commands));
  }, []);

  const unregister = useCallback((sourceId: string) => {
    setRegistry((prev) => {
      if (!prev.has(sourceId)) return prev;
      const next = new Map(prev);
      next.delete(sourceId);
      return next;
    });
  }, []);

  const actions = useMemo<CommandRegistryActions>(
    () => ({ register, unregister }),
    [register, unregister],
  );

  const commands = useMemo(() => [...registry.values()].flat(), [registry]);

  return (
    <CommandRegistryActionsContext value={actions}>
      <RegisteredCommandsContext value={commands}>{children}</RegisteredCommandsContext>
    </CommandRegistryActionsContext>
  );
}
