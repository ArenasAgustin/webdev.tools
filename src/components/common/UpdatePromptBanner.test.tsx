import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Link, MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { UpdatePromptBanner } from "./UpdatePromptBanner";
import { SW_UPDATE_EVENT } from "@/hooks/useServiceWorkerUpdate";

describe("UpdatePromptBanner", () => {
  const originalLocation = window.location;
  const reload = vi.fn();
  const stored = new Map<string, string>();

  const renderBanner = () =>
    render(
      <MemoryRouter initialEntries={["/playground/css"]}>
        <UpdatePromptBanner />
        <Link to="/playground/url">go to URL</Link>
        <textarea aria-label="editor" />
      </MemoryRouter>,
    );
  const announceUpdate = () =>
    act(() => {
      (window as { __swUpdateReady?: boolean }).__swUpdateReady = true;
      window.dispatchEvent(new Event(SW_UPDATE_EVENT));
    });
  const type = () => fireEvent.keyDown(screen.getByRole("textbox"), { key: "a" });

  beforeEach(() => {
    reload.mockClear();
    stored.clear();
    vi.stubGlobal("sessionStorage", {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
    });
    Object.defineProperty(window, "location", {
      value: { ...originalLocation, reload },
      configurable: true,
    });
  });

  afterEach(() => {
    delete (window as { __swUpdateReady?: boolean }).__swUpdateReady;
    Object.defineProperty(window, "location", { value: originalLocation, configurable: true });
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("renders nothing until a new version takes over", () => {
    renderBanner();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
  });

  it("reloads by itself while the page is untouched", () => {
    renderBanner();
    announceUpdate();
    expect(reload).toHaveBeenCalledOnce();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("reloads by itself when the update happened before the app mounted", () => {
    (window as { __swUpdateReady?: boolean }).__swUpdateReady = true;
    renderBanner();
    expect(reload).toHaveBeenCalledOnce();
  });

  it.each([
    ["typing", type],
    ["clicking", () => fireEvent.pointerDown(screen.getByRole("textbox"))],
    ["dropping a file", () => fireEvent.drop(screen.getByRole("textbox"))],
  ])("asks instead of reloading after %s", (_, interact) => {
    renderBanner();
    interact();
    announceUpdate();

    expect(screen.getByRole("status")).toHaveTextContent("Hay una nueva versión disponible");
    expect(reload).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Recargar" }));
    expect(reload).toHaveBeenCalledOnce();
  });

  it("applies a pending update when the user switches tools, even if dismissed", () => {
    renderBanner();
    type();
    announceUpdate();
    fireEvent.click(screen.getByRole("button", { name: "Descartar" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("link", { name: "go to URL" }));
    expect(reload).toHaveBeenCalledOnce();
  });

  it("counts the page as untouched again after switching tools", () => {
    renderBanner();
    type();
    fireEvent.click(screen.getByRole("link", { name: "go to URL" }));
    expect(reload).not.toHaveBeenCalled();

    announceUpdate();
    expect(reload).toHaveBeenCalledOnce();
  });

  it("never reloads by itself twice in a minute", () => {
    vi.useFakeTimers();
    const first = renderBanner();
    announceUpdate();
    first.unmount();

    renderBanner();
    expect(reload).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toBeInTheDocument();

    vi.advanceTimersByTime(60_001);
    fireEvent.click(screen.getByRole("link", { name: "go to URL" }));
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it("asks when the last reload cannot be remembered", () => {
    vi.stubGlobal("sessionStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
    });
    renderBanner();
    announceUpdate();
    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
});
