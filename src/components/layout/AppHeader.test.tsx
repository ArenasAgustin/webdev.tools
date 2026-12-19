import { afterEach, describe, it, expect, vi } from "vitest";
import i18n from "i18next";
import { useMemo, useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AppHeader } from "./AppHeader";
import { CommandRegistryProvider } from "@/context/CommandRegistryContext";
import { Modal } from "@/components/common/Modal";
import { useRegisterCommands } from "@/hooks/useRegisterCommands";
import type { Command } from "@/types/command";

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
    expect(screen.getByRole("link", { name: "webdev.tools — inicio" })).toHaveAttribute(
      "href",
      "/",
    );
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

  it("shrinks the search button on phones without losing its accessible name", () => {
    renderAt("/");
    const button = screen.getByRole("button", { name: "Buscar herramientas y comandos (Ctrl K)" });
    // The shortcut needs a keyboard, and the text does not fit next to the brand at 360px.
    expect(within(button).getByText("Ctrl K")).toHaveClass("hidden", "sm:inline");
    expect(within(button).getByText("Buscar")).toHaveClass("hidden", "min-[380px]:inline");
    expect(button).toHaveClass("min-h-target", "min-w-target");
  });

  it("hides the tool nav below 640px and keeps the search button visible", () => {
    renderAt("/");
    const nav = screen.getByRole("navigation", { name: "Herramientas" });
    expect(nav.className).toContain("hidden");
    expect(nav.className).toContain("sm:block");
    expect(
      screen.getByRole("button", { name: "Buscar herramientas y comandos (Ctrl K)" }).className,
    ).not.toContain("hidden");
  });

  it("shows the language toggle and the GitHub link", () => {
    renderAt("/");
    expect(screen.getByRole("button", { name: "Seleccionar idioma" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Repositorio en GitHub" })).toBeInTheDocument();
  });

  it("opens the search dialog from the button, with the Ctrl K hint", () => {
    renderAt("/");
    const button = screen.getByRole("button", { name: "Buscar herramientas y comandos (Ctrl K)" });
    expect(button).toHaveTextContent("Buscar");
    expect(button).toHaveTextContent("Ctrl K");
    fireEvent.click(button);
    expect(screen.getByRole("dialog", { name: "Paleta de comandos" })).toBeInTheDocument();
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
    fireEvent.click(screen.getByRole("button", { name: "Buscar herramientas y comandos (Ctrl K)" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByRole("combobox"), { target: { value: "has" } });
    fireEvent.keyDown(within(dialog).getByRole("combobox"), { key: "Enter" });
    expect(screen.getByTestId("location")).toHaveTextContent("/playground/hash");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  describe("with registered playground commands", () => {
    function FakeSource({ onFormat }: { onFormat: () => void }) {
      const [modalOpen, setModalOpen] = useState(false);
      const commands = useMemo<readonly Command[]>(
        () => [
          { id: "action:format", group: "actions", label: "Formatear", run: onFormat },
          {
            id: "app:config",
            group: "app",
            label: "Abrir configuración",
            run: () => setModalOpen(true),
          },
        ],
        [onFormat],
      );
      useRegisterCommands("fake", commands);
      return (
        <Modal
          isOpen={modalOpen}
          title="Config"
          icon="settings"
          onClose={() => setModalOpen(false)}
        >
          <button type="button">inside</button>
        </Modal>
      );
    }

    function renderWithSource(onFormat: () => void, path = "/playground/css") {
      render(
        <MemoryRouter initialEntries={[path]}>
          <CommandRegistryProvider>
            <AppHeader />
            <FakeSource onFormat={onFormat} />
            <Routes>
              <Route path="*" element={<Location />} />
            </Routes>
          </CommandRegistryProvider>
        </MemoryRouter>,
      );
    }

    const searchButton = () => screen.getByRole("button", { name: "Buscar herramientas y comandos (Ctrl K)" });

    it("lists Actions first, then Tools, then App", () => {
      renderWithSource(vi.fn());
      fireEvent.click(searchButton());
      const dialog = screen.getByRole("dialog");
      const headings = within(dialog)
        .getAllByRole("group")
        .map((g) => g.getAttribute("aria-labelledby"))
        .map((id) => document.getElementById(id ?? "")?.textContent);
      expect(headings[0]).toBe("Acciones");
      expect(headings[1]).toBe("Herramientas");
      expect(headings.at(-1)).toBe("Aplicación");
    });

    it("runs the command only after the palette has closed", () => {
      const seen: boolean[] = [];
      renderWithSource(() => seen.push(screen.queryByRole("dialog") !== null));
      fireEvent.click(searchButton());
      fireEvent.click(screen.getByRole("option", { name: "Formatear" }));
      expect(seen).toEqual([false]);
    });

    it("opens a modal from a command with the palette gone, and restores focus on close", () => {
      renderWithSource(vi.fn());
      const opener = searchButton();
      opener.focus();
      fireEvent.click(opener);
      fireEvent.click(screen.getByRole("option", { name: "Abrir configuración" }));

      const dialogs = screen.getAllByRole("dialog");
      expect(dialogs).toHaveLength(1);
      expect(within(dialogs[0]).getByRole("button", { name: "inside" })).toBeInTheDocument();
      expect(screen.queryByRole("combobox")).not.toBeInTheDocument();

      fireEvent.keyDown(document, { key: "Escape" });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(opener).toHaveFocus();
    });

    it("shows no Actions heading on routes without registered commands", () => {
      renderAt("/");
      fireEvent.click(searchButton());
      expect(screen.queryByText("Acciones")).not.toBeInTheDocument();
    });
  });

  describe("language commands", () => {
    afterEach(async () => {
      await i18n.changeLanguage("es");
    });

    const openPalette = () => fireEvent.click(screen.getByRole("button", { name: /Ctrl K/ }));

    it.each(["/", "/playground/json", "/does-not-exist"])(
      "lists Español and English in the App group on %s",
      (path) => {
        renderAt(path);
        openPalette();
        const dialog = screen.getByRole("dialog");
        const app = within(dialog).getByRole("group", { name: "Aplicación" });
        expect(within(app).getByRole("option", { name: "Español" })).toBeInTheDocument();
        expect(within(app).getByRole("option", { name: "English" })).toBeInTheDocument();
      },
    );

    it("disables the entry of the active language", () => {
      renderAt("/");
      openPalette();
      expect(screen.getByRole("option", { name: "Español" })).toHaveAttribute(
        "aria-disabled",
        "true",
      );
      expect(screen.getByRole("option", { name: "English" })).not.toHaveAttribute("aria-disabled");
    });

    it("shows the languages icon on both entries", () => {
      renderAt("/");
      openPalette();
      for (const name of ["Español", "English"]) {
        const option = screen.getByRole("option", { name });
        expect(option.querySelector('svg[data-icon="languages"]')).not.toBeNull();
      }
    });

    it("finds both entries by the idioma keyword", () => {
      renderAt("/");
      openPalette();
      fireEvent.change(screen.getByRole("combobox"), { target: { value: "idioma" } });
      expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
        "Español",
        "English",
      ]);
    });

    it("switches the language when English is selected", () => {
      renderAt("/");
      openPalette();
      fireEvent.click(screen.getByRole("option", { name: "English" }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(i18n.resolvedLanguage).toBe("en");
      expect(screen.getByRole("button", { name: "Search tools and commands (Ctrl K)" })).toBeInTheDocument();
    });

    it("renders no shortcut hint on tool and language rows", () => {
      renderAt("/");
      openPalette();
      expect(screen.getByRole("dialog").querySelector('[role="listbox"] kbd')).toBeNull();
    });
  });
});
