import { describe, it, expect } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AppHeader } from "./AppHeader";

function Location() {
  return <p data-testid="location">{useLocation().pathname}</p>;
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppHeader />
      <Routes>
        <Route path="*" element={<Location />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("AppHeader", () => {
  it("is the single banner landmark with a labelled nav", () => {
    renderAt("/");
    expect(screen.getAllByRole("banner")).toHaveLength(1);
    expect(screen.getByRole("navigation", { name: "Herramientas" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "webdev.tools — inicio" })).toHaveAttribute("href", "/");
  });

  it("marks only the current tool with aria-current on /playground/json", () => {
    renderAt("/playground/json");
    const nav = screen.getByRole("navigation", { name: "Herramientas" });
    const current = nav.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAttribute("href", "/playground/json");
  });

  it("marks no tool on the home route", () => {
    renderAt("/");
    expect(document.querySelector('nav [aria-current="page"]')).toBeNull();
  });

  it("hides the tool nav below 640px and keeps the search button visible", () => {
    renderAt("/");
    const nav = screen.getByRole("navigation", { name: "Herramientas" });
    expect(nav.className).toContain("hidden");
    expect(nav.className).toContain("sm:block");
    expect(screen.getByRole("button", { name: "Buscar herramientas (Ctrl K)" }).className).not.toContain(
      "hidden",
    );
  });

  it("shows the language toggle and the GitHub link", () => {
    renderAt("/");
    expect(screen.getByRole("button", { name: "Seleccionar idioma" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Repositorio en GitHub" })).toBeInTheDocument();
  });

  it("opens the search dialog from the button, with the Ctrl K hint", () => {
    renderAt("/");
    const button = screen.getByRole("button", { name: "Buscar herramientas (Ctrl K)" });
    expect(button).toHaveTextContent("Buscar");
    expect(button).toHaveTextContent("Ctrl K");
    fireEvent.click(button);
    expect(screen.getByRole("dialog", { name: "Buscar herramientas" })).toBeInTheDocument();
  });

  it("toggles the dialog with Ctrl+K", () => {
    renderAt("/");
    fireEvent.keyDown(window, { key: "k", code: "KeyK", ctrlKey: true });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "k", code: "KeyK", ctrlKey: true });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("navigates to the chosen tool and closes the dialog", () => {
    renderAt("/");
    fireEvent.click(screen.getByRole("button", { name: "Buscar herramientas (Ctrl K)" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByRole("combobox"), { target: { value: "has" } });
    fireEvent.keyDown(within(dialog).getByRole("combobox"), { key: "Enter" });
    expect(screen.getByTestId("location")).toHaveTextContent("/playground/hash");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
