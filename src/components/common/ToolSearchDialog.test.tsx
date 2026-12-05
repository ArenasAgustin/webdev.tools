import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ToolSearchDialog } from "./ToolSearchDialog";

const items = [
  { id: "json", name: "JSON", keywords: ["jsonpath"] },
  { id: "hash", name: "Hash" },
  { id: "timestamp", name: "Conversión de tiempo" },
];

function setup(overrides: Partial<React.ComponentProps<typeof ToolSearchDialog>> = {}) {
  const onSelect = vi.fn();
  const onClose = vi.fn();
  render(<ToolSearchDialog isOpen items={items} onSelect={onSelect} onClose={onClose} {...overrides} />);
  return { onSelect, onClose, input: screen.getByRole("combobox", { name: "Nombre de la herramienta" }) };
}

describe("ToolSearchDialog", () => {
  it("renders nothing when closed", () => {
    render(<ToolSearchDialog isOpen={false} items={items} onSelect={vi.fn()} onClose={vi.fn()} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("focuses the input and lists every tool for an empty query", () => {
    const { input } = setup();
    expect(input).toHaveFocus();
    expect(screen.getByRole("dialog", { name: "Buscar herramientas" })).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("filters by name, ignoring case and accents", () => {
    const { input } = setup();
    fireEvent.change(input, { target: { value: "conversion" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Conversión de tiempo"]);
    fireEvent.change(input, { target: { value: "HAS" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Hash"]);
  });

  it("wires combobox aria to the active option", () => {
    const { input } = setup();
    const listbox = screen.getByRole("listbox", { name: "Herramientas encontradas" });
    expect(input).toHaveAttribute("aria-controls", listbox.id);
    expect(input).toHaveAttribute("aria-expanded", "true");
    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute("aria-activedescendant", options[0].id);

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[1].id);
  });

  it("selects the active option with ArrowDown + Enter", () => {
    const { input, onSelect } = setup();
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("hash");
  });

  it("wraps ArrowUp from the first option to the last", () => {
    const { input, onSelect } = setup();
    fireEvent.keyDown(input, { key: "ArrowUp" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("timestamp");
  });

  it("selects on click", () => {
    const { onSelect } = setup();
    fireEvent.click(screen.getByRole("option", { name: "Hash" }));
    expect(onSelect).toHaveBeenCalledWith("hash");
  });

  it("closes on Escape", () => {
    const { onClose } = setup();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("announces no results with role=status and does not select on Enter", () => {
    const { input, onSelect } = setup();
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByRole("status")).toHaveTextContent("Ninguna herramienta coincide con “zzz”");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).not.toHaveBeenCalled();
  });
});
