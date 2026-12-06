import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import i18n from "i18next";
import { Home } from "./Home";
import { AppHeader } from "@/components/layout/AppHeader";
import { playgroundRegistry } from "@/playgrounds/registry";

describe("Home", () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage("es"));
  });

  it("lets the user switch the language from the app header", () => {
    render(
      <MemoryRouter>
        <AppHeader />
        <Home />
      </MemoryRouter>,
    );

    const banner = screen.getByRole("banner");
    fireEvent.click(screen.getByRole("button", { name: "Seleccionar idioma" }));
    expect(banner).toContainElement(screen.getByRole("menu"));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "EN" }));

    expect(i18n.resolvedLanguage).toBe("en");
  });

  it("adds no banner landmark of its own (the app header is the only one)", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("shows the headline and links to every registered tool", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Formateá, validá y transformá tu código al instante",
    );
    const hrefs = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"))
      .filter((href) => href?.startsWith("/playground/"));
    expect(hrefs).toEqual(playgroundRegistry.map((p) => `/playground/${p.id}`));
  });

  it("states the offline and privacy copy", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );
    expect(screen.getByText(/funciona sin conexión · nada sale de tu equipo/)).toBeInTheDocument();
  });
});
