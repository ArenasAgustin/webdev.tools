import { useEffect } from "react";
import { describe, it, expect } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { CommandRegistryProvider } from "@/context/CommandRegistryContext";
import { ToastProvider } from "@/context/ToastContext";
import { useRegisteredCommands } from "@/hooks/useRegisteredCommands";
import type { Command } from "@/types/command";
import { UrlPlayground } from "./UrlPlayground";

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
      {withPlayground && <UrlPlayground />}
      <Reader />
    </CommandRegistryProvider>
  </ToastProvider>
);

const command = (id: string) => holder.commands.find((c) => c.id === id);

describe("UrlPlayground palette commands", () => {
  it("registers copy, swap and clear as actions", () => {
    render(tree(true));
    expect(screen.getByTestId("ids")).toHaveTextContent(
      "action:copy-output,action:swap,action:clear-input",
    );
    expect(holder.commands.every((c) => c.group === "actions")).toBe(true);
  });

  it("disables copy and swap once clear leaves no output, like the output buttons", () => {
    render(tree(true));
    expect(command("action:copy-output")?.disabled).toBe(false);
    expect(command("action:swap")?.disabled).toBe(false);

    act(() => command("action:clear-input")?.run());
    expect(screen.getAllByRole("textbox")[0]).toHaveValue("");
    expect(command("action:copy-output")?.disabled).toBe(true);
    expect(command("action:swap")?.disabled).toBe(true);
    expect(command("action:clear-input")?.disabled).toBeFalsy();
  });

  it("removes its commands when the playground unmounts", () => {
    const { rerender } = render(tree(true));
    rerender(tree(false));
    expect(screen.getByTestId("ids")).toBeEmptyDOMElement();
  });
});
