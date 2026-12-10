import { use, useEffect } from "react";
import { CommandRegistryActionsContext } from "@/context/commandRegistry.context";
import type { Command } from "@/types/command";

/**
 * Publishes `commands` to the command palette for as long as the caller is mounted.
 *
 * Contract: pass a memoized array (useMemo). A fresh array on every render re-publishes
 * on every render. `run` closures should forward to the latest handlers (via a ref) so
 * handler identity changes never require re-registration.
 */
export function useRegisterCommands(sourceId: string, commands: readonly Command[]): void {
  const { register, unregister } = use(CommandRegistryActionsContext);

  useEffect(() => {
    register(sourceId, commands);
    return () => unregister(sourceId);
  }, [register, unregister, sourceId, commands]);
}
