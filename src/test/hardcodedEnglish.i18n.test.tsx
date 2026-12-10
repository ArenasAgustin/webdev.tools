import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { EditorTabBar } from "@/components/editor/EditorTabBar";
import { AppHeader } from "@/components/layout/AppHeader";
import { ColorsPlayground } from "@/playgrounds/colors/ColorsPlayground";

vi.mock("@/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() }),
}));

// Tests run in Spanish: any English accessible name here is hardcoded copy.
describe("accessible names follow the UI language", () => {
  it("editor tab bar", () => {
    render(<EditorTabBar activeTab="input" onTabChange={vi.fn()} />);
    expect(screen.getByRole("tablist", { name: "Paneles del editor" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Entrada" })).toBeInTheDocument();
  });

  it("app header links, nav and search", () => {
    render(
      <MemoryRouter>
        <AppHeader />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Repositorio en GitHub" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Herramientas" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Buscar herramientas y comandos (Ctrl K)" })).toBeInTheDocument();
  });

  it("color picker sliders", () => {
    render(<ColorsPlayground />);
    expect(screen.getByRole("slider", { name: "Saturación y brillo" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Tono" })).toBeInTheDocument();
  });
});
