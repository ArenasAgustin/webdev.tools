import { describe, it, expect, afterEach, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "@/App";

// Keep the real Monaco loader (a CDN script tag) out of jsdom: it never resolves here.
vi.mock("@monaco-editor/react", () => ({
  loader: {
    config: vi.fn(),
    init: () => Object.assign(new Promise(() => undefined), { cancel: vi.fn() }),
  },
}));

// The playground is lazy-loaded; under coverage instrumentation that can exceed the 1s default.
const SLOW = { timeout: 10000 };

const openPalette = () => fireEvent.keyDown(window, { key: "k", code: "KeyK", ctrlKey: true });

describe("App command registry", () => {
  afterEach(() => window.history.pushState({}, "", "/"));

  it("lists the playground's actions in the palette and drops them on route switch", async () => {
    window.history.pushState({}, "", "/playground/css");
    render(<App />);

    await screen.findByRole("main", {}, SLOW);
    openPalette();
    await screen.findByRole("dialog");
    await screen.findByRole("option", { name: /Formatear/ }, SLOW);
    openPalette();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    fireEvent.click(screen.getByRole("link", { name: "webdev.tools — inicio" }));
    await waitFor(() => expect(window.location.pathname).toBe("/"));
    openPalette();
    await screen.findByRole("dialog");
    expect(screen.queryByRole("option", { name: /Formatear/ })).not.toBeInTheDocument();
  }, 30000);
});
