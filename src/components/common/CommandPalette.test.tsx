import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { Command, CommandGroup } from "@/types/command";
import { CommandPalette } from "./CommandPalette";

const cmd = (
  id: string,
  group: CommandGroup,
  label: string,
  extra: Partial<Command> = {},
): Command => ({ id, group, label, run: vi.fn(), ...extra });

const tools: Command[] = [
  cmd("tool:json", "tools", "JSON", { keywords: ["jsonpath"] }),
  cmd("tool:hash", "tools", "Hash"),
  cmd("tool:timestamp", "tools", "Conversión de tiempo"),
];

const mixed: Command[] = [
  cmd("action:format", "actions", "Formatear", { shortcut: "format" }),
  cmd("action:minify", "actions", "Minificar", { disabled: true }),
  cmd("action:clean", "actions", "Limpiar"),
  ...tools,
];

const ORDER: CommandGroup[] = ["actions", "tools", "app"];

function setup(
  commands: readonly Command[] = tools,
  overrides: Partial<React.ComponentProps<typeof CommandPalette>> = {},
) {
  const onRun = vi.fn();
  const onClose = vi.fn();
  render(
    <CommandPalette
      isOpen
      commands={commands}
      groupOrder={ORDER}
      onRun={onRun}
      onClose={onClose}
      {...overrides}
    />,
  );
  return {
    onRun,
    onClose,
    input: screen.getByRole("combobox", { name: "Buscar herramientas y comandos" }),
  };
}

const runIds = (onRun: ReturnType<typeof vi.fn>) =>
  onRun.mock.calls.map((call) => (call[0] as Command).id);

describe("CommandPalette", () => {
  it("renders nothing when closed", () => {
    render(
      <CommandPalette
        isOpen={false}
        commands={tools}
        groupOrder={ORDER}
        onRun={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("focuses the input and lists every command for an empty query", () => {
    const { input } = setup();
    expect(input).toHaveFocus();
    expect(screen.getByRole("dialog", { name: "Paleta de comandos" })).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("shows the tools-and-commands placeholder", () => {
    const { input } = setup();
    expect(input).toHaveAttribute("placeholder", "Buscar herramientas y comandos");
  });

  it("filters by label, ignoring case and accents", () => {
    const { input } = setup();
    fireEvent.change(input, { target: { value: "conversion" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Conversión de tiempo",
    ]);
    fireEvent.change(input, { target: { value: "HAS" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Hash"]);
  });

  it("wires combobox aria to the active option", () => {
    const { input } = setup();
    const listbox = screen.getByRole("listbox", { name: "Resultados" });
    expect(input).toHaveAttribute("aria-controls", listbox.id);
    expect(input).toHaveAttribute("aria-expanded", "true");
    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute("aria-activedescendant", options[0].id);

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[1].id);
  });

  it("runs the active command with ArrowDown + Enter", () => {
    const { input, onRun } = setup();
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(runIds(onRun)).toEqual(["tool:hash"]);
  });

  it("wraps ArrowUp from the first option to the last", () => {
    const { input, onRun } = setup();
    fireEvent.keyDown(input, { key: "ArrowUp" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(runIds(onRun)).toEqual(["tool:timestamp"]);
  });

  it("jumps with Home and End", () => {
    const { input, onRun } = setup();
    fireEvent.keyDown(input, { key: "End" });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyDown(input, { key: "Home" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(runIds(onRun)).toEqual(["tool:timestamp", "tool:json"]);
  });

  it("runs on click", () => {
    const { onRun } = setup();
    fireEvent.click(screen.getByRole("option", { name: "Hash" }));
    expect(runIds(onRun)).toEqual(["tool:hash"]);
  });

  it("closes on Escape", () => {
    const { onClose } = setup();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("announces no results with role=status and does not run on Enter", () => {
    const { input, onRun } = setup();
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByRole("status")).toHaveTextContent("Nada coincide con “zzz”");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onRun).not.toHaveBeenCalled();
  });

  describe("sections", () => {
    it("renders a single section flat, without group wrappers", () => {
      setup();
      expect(screen.queryByRole("group")).not.toBeInTheDocument();
    });

    it("renders labelled groups only with two or more non-empty sections", () => {
      const { input } = setup(mixed);
      const groups = screen.getAllByRole("group");
      expect(groups).toHaveLength(2);
      for (const group of groups) {
        const labelId = group.getAttribute("aria-labelledby");
        expect(labelId).toBeTruthy();
        expect(document.getElementById(labelId!)).toBeInTheDocument();
      }
      expect(within(groups[0]).getAllByRole("option")).toHaveLength(3);
      expect(within(groups[1]).getAllByRole("option")).toHaveLength(3);

      // Filtering down to one section drops the wrappers again.
      fireEvent.change(input, { target: { value: "hash" } });
      expect(screen.queryByRole("group")).not.toBeInTheDocument();
    });

    it("moves the active descendant across group boundaries", () => {
      const { input } = setup(mixed);
      // Actions: Formatear, (Minificar disabled), Limpiar | Tools: JSON...
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "ArrowDown" });
      const json = screen.getByRole("option", { name: "JSON" });
      expect(json).toHaveAttribute("aria-selected", "true");
      expect(input).toHaveAttribute("aria-activedescendant", json.id);
    });
  });

  describe("disabled commands", () => {
    it("starts on the first enabled command", () => {
      const commands = [cmd("action:a", "actions", "Alfa", { disabled: true }), ...tools];
      const { input } = setup(commands);
      const json = screen.getByRole("option", { name: "JSON" });
      expect(json).toHaveAttribute("aria-selected", "true");
      expect(input).toHaveAttribute("aria-activedescendant", json.id);
    });

    it("skips disabled commands with arrows", () => {
      const { input, onRun } = setup(mixed);
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "Enter" });
      expect(runIds(onRun)).toEqual(["action:clean"]);
      fireEvent.keyDown(input, { key: "ArrowUp" });
      fireEvent.keyDown(input, { key: "Enter" });
      expect(runIds(onRun)).toEqual(["action:clean", "action:format"]);
    });

    it("marks them aria-disabled and ignores clicks", () => {
      const { onRun } = setup(mixed);
      const option = screen.getByRole("option", { name: "Minificar" });
      expect(option).toHaveAttribute("aria-disabled", "true");
      fireEvent.click(option);
      fireEvent.mouseMove(option);
      expect(onRun).not.toHaveBeenCalled();
      expect(option).toHaveAttribute("aria-selected", "false");
    });

    it("does not run on Enter when every command is disabled", () => {
      const { input, onRun } = setup([cmd("app:x", "app", "Equis", { disabled: true })]);
      fireEvent.keyDown(input, { key: "Enter" });
      expect(onRun).not.toHaveBeenCalled();
      expect(input).not.toHaveAttribute("aria-activedescendant");
    });
  });

  describe("shortcut hints", () => {
    it("renders an aria-hidden kbd without altering the option name", () => {
      setup(mixed);
      const option = screen.getByRole("option", { name: "Formatear" });
      const kbd = option.querySelector("kbd");
      expect(kbd).not.toBeNull();
      expect(kbd).toHaveAttribute("aria-hidden", "true");
      expect(kbd?.textContent).not.toBe("");
    });

    it("renders no kbd for commands without a shortcut", () => {
      setup(tools);
      expect(document.querySelector("kbd")).toBeNull();
    });
  });
});
