import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ActionList } from "./ActionList";
import type { ToolbarAction } from "@/types/toolbar";

const actions: ToolbarAction[] = [
  {
    id: "execute",
    shortcut: "execute",
    label: "Ejecutar",
    icon: "play",
    variant: "primary",
    onClick: vi.fn(),
  },
  {
    id: "format",
    shortcut: "format",
    label: "Formatear",
    icon: "indent",
    variant: "secondary",
    onClick: vi.fn(),
  },
  { id: "plain", label: "Sin atajo", icon: "zap", variant: "secondary", onClick: vi.fn() },
];

describe("ActionList", () => {
  it("renders every action as a button in a labelled list", () => {
    render(<ActionList actions={actions} ariaLabel="Acciones" />);
    expect(screen.getByRole("list", { name: "Acciones" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Ejecutar" })).toBeInTheDocument();
  });

  it("shows the shortcut as kbd text and exposes aria-keyshortcuts", () => {
    render(<ActionList actions={actions} ariaLabel="Acciones" />);
    const format = screen.getByRole("button", { name: "Formatear" });
    expect(format).toHaveAttribute("aria-keyshortcuts", "Control+Shift+F");
    expect(format.querySelector("kbd")).toHaveTextContent("Ctrl/⌘+Shift+F");

    const plain = screen.getByRole("button", { name: "Sin atajo" });
    expect(plain).not.toHaveAttribute("aria-keyshortcuts");
    expect(plain.querySelector("kbd")).toBeNull();
  });

  it("has exactly one primary row", () => {
    render(<ActionList actions={actions} ariaLabel="Acciones" />);
    const primaries = screen
      .getAllByRole("button")
      .filter((button) => button.getAttribute("data-variant") === "primary");
    expect(primaries).toHaveLength(1);
    expect(primaries[0]).toHaveAccessibleName("Ejecutar");
  });

  it("calls onClick and respects disabled", () => {
    const onClick = vi.fn();
    render(
      <ActionList
        ariaLabel="Acciones"
        actions={[
          { label: "Go", icon: "play", variant: "primary", onClick },
          { label: "Off", icon: "close", variant: "secondary", onClick, disabled: true },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    fireEvent.click(screen.getByRole("button", { name: "Off" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Off" })).toBeDisabled();
  });

  it("marks a loading action busy with a spinner", () => {
    render(
      <ActionList
        ariaLabel="Acciones"
        actions={[
          { label: "Wait", icon: "play", variant: "primary", onClick: vi.fn(), loading: true },
        ]}
      />,
    );
    const button = screen.getByRole("button", { name: "Wait" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button.querySelector(".animate-spin")).not.toBeNull();
  });

  it("renders secondary items after the actions", () => {
    const onClick = vi.fn();
    render(
      <ActionList
        ariaLabel="Acciones"
        actions={actions}
        secondaryItems={[
          { id: "cfg", label: "Configurar", icon: "settings", onClick, shortcut: "openConfig" },
        ]}
      />,
    );
    const config = screen.getByRole("button", { name: "Configurar" });
    expect(config).toHaveAttribute("aria-keyshortcuts", "Control+,");
    fireEvent.click(config);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
