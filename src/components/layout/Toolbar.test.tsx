import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Toolbar } from "./Toolbar";
import type { ToolbarConfig } from "@/types/toolbar";

const tools: ToolbarConfig = {
  actions: [
    { id: "format", label: "Format", icon: "indent", variant: "primary", onClick: vi.fn() },
  ],
};

describe("Toolbar", () => {
  it("renders the actions as a labelled list with no collapse toggle", () => {
    render(<Toolbar variant="generic" tools={tools} />);

    expect(screen.getByRole("list", { name: "Acciones" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Format" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { expanded: false })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { expanded: true })).not.toBeInTheDocument();
  });

  it("runs the action handler on click", () => {
    const onClick = vi.fn();
    render(
      <Toolbar
        variant="generic"
        tools={{ actions: [{ label: "Run", icon: "play", variant: "primary", onClick }] }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("adds shortcuts and diff rows when their handlers are provided", () => {
    const onOpenShortcuts = vi.fn();
    const onOpenDiff = vi.fn();
    render(<Toolbar variant="generic" tools={{ ...tools, onOpenShortcuts, onOpenDiff }} />);

    fireEvent.click(screen.getByRole("button", { name: "Ver atajos de teclado" }));
    fireEvent.click(screen.getByRole("button", { name: "Ver diferencias input/output" }));
    expect(onOpenShortcuts).toHaveBeenCalledTimes(1);
    expect(onOpenDiff).toHaveBeenCalledTimes(1);
  });

  it("opens the config handler from the configuration row", () => {
    const onOpenConfig = vi.fn();
    render(<Toolbar variant="generic" tools={{ ...tools, onOpenConfig }} />);
    fireEvent.click(screen.getByRole("button", { name: "Configurar herramientas" }));
    expect(onOpenConfig).toHaveBeenCalledTimes(1);
  });

  it("renders extra content after the actions", () => {
    render(<Toolbar variant="generic" tools={tools} extraContent={<p>extra</p>} />);
    expect(screen.getByText("extra")).toBeInTheDocument();
  });
});
