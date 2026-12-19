import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useState } from "react";
import { ErrorBoundary } from "./ErrorBoundary";
import es from "@/locales/es/translation.json";

function Boom(): never {
  throw new Error("boom");
}

function Toggle() {
  const [broken, setBroken] = useState(false);
  return (
    <>
      {/* Same classes as the boundary heading: a global selector would focus this one */}
      <h2 className="text-lg font-semibold text-white">Unrelated heading</h2>
      <button type="button" onClick={() => setBroken(true)}>
        break
      </button>
      <ErrorBoundary name="Demo">{broken ? <Boom /> : <p>ok</p>}</ErrorBoundary>
    </>
  );
}

describe("ErrorBoundary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("moves focus to its own error heading when a child throws", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Toggle />);

    fireEvent.click(screen.getByRole("button", { name: "break" }));

    const heading = screen.getByRole("heading", { name: /demo/i });
    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(heading).toHaveFocus();
  });

  it("explains a tool that could not be downloaded, and reloads to retry", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const reload = vi.spyOn(window.location, "reload").mockImplementation(() => {});
    const MissingChunk = (): never => {
      throw new TypeError("Failed to fetch dynamically imported module: /assets/a.js");
    };
    render(
      <ErrorBoundary name="Demo">
        <MissingChunk />
      </ErrorBoundary>,
    );

    expect(screen.getByText(es.error.notDownloaded)).toBeInTheDocument();
    expect(screen.queryByText(/dynamically imported/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: es.error.retry }));
    expect(reload).toHaveBeenCalledOnce();
  });
});
