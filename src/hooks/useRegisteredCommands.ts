import { use } from "react";
import { RegisteredCommandsContext } from "@/context/commandRegistry.context";
import type { Command } from "@/types/command";

/** Every command currently published to the palette registry (empty without a provider). */
export function useRegisteredCommands(): readonly Command[] {
  return use(RegisteredCommandsContext);
}
