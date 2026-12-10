import { useEffect } from "react";
import { describe, it, expect } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { CommandRegistryProvider } from "@/context/CommandRegistryContext";
import { ToastProvider } from "@/context/ToastContext";
import { useRegisteredCommands } from "@/hooks/useRegisteredCommands";
import type { Command } from "@/types/command";
import { TimestampPlayground } from "./TimestampPlayground";

const holder: { commands: readonly Command[] } = { commands: [] };
function Reader() {
  const commands = useRegisteredCommands();
  useEffect(() => {
    holder.commands = commands;
  });
  return <p data-testid="ids">{commands.map((c) => c.id).join(",")}</p>;
}

const tree = (withPlayground: boolean) => (
  <ToastProvider>
    <CommandRegistryProvider>
      {withPlayground && <TimestampPlayground />}
      <Reader />
    </CommandRegistryProvider>
  </ToastProvider>
);

const command = (id: string) => holder.commands.find((c) => c.id === id);

describe("TimestampPlayground palette commands", () => {
  it("registers convert, now and clear as actions", () => {
    render(tree(true));
    expect(screen.getByTestId("ids")).toHaveTextContent(
      "action:convert,action:now,action:clear-input",
    );
    expect(holder.commands.every((c) => c.group === "actions")).toBe(true);
  });

  it("runs now and clear against the playground input", () => {
    render(tree(true));
    const input = screen.getByRole("textbox", { name: /timestamp/i });

    act(() => command("action:now")?.run());
    expect((input as HTMLInputElement).value).toMatch(/^\d+$/);

    act(() => command("action:clear-input")?.run());
    expect(input).toHaveValue("");
  });

  it("removes its commands when the playground unmounts", () => {
    const { rerender } = render(tree(true));
    rerender(tree(false));
    expect(screen.getByTestId("ids")).toBeEmptyDOMElement();
  });
});
