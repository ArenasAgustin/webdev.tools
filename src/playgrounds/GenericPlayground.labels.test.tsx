import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";

vi.mock("@/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() }),
}));

vi.mock("@/hooks/useJsonParser", () => ({
  useJsonParser: () => ({ isValid: true, error: null }),
}));

vi.mock("@/services/json/worker", () => ({
  formatJsonAsync: vi.fn(() => Promise.resolve({ ok: true, value: "{}" })),
  minifyJsonAsync: vi.fn(() => Promise.resolve({ ok: true, value: "{}" })),
  cleanJsonAsync: vi.fn(() => Promise.resolve({ ok: true, value: "{}" })),
  applyJsonPathAsync: vi.fn(() => Promise.resolve({ ok: true, value: "{}" })),
}));

vi.mock("@/components/editor/GenericEditors", () => ({
  GenericEditors: ({
    inputLabel,
    outputLabel,
    onInputChange,
  }: {
    inputLabel?: string;
    outputLabel?: string;
    onInputChange: (value: string) => void;
  }) => (
    <div>
      <h2 data-testid="input-label">{inputLabel}</h2>
      <h2 data-testid="output-label">{outputLabel}</h2>
      <button onClick={() => onInputChange('{"a":1}')}>set-input</button>
    </div>
  ),
}));

import { JsonPlayground } from "./json/JsonPlayground";

describe("GenericPlayground editor labels", () => {
  it("labels the editors A — Entrada / B — Salida while idle", () => {
    render(<JsonPlayground />);
    expect(screen.getByTestId("input-label")).toHaveTextContent("A — Entrada");
    expect(screen.getByTestId("output-label")).toHaveTextContent(/^B — Salida$/);
  });

  it("names the output after the last action that ran", async () => {
    render(<JsonPlayground />);
    fireEvent.click(screen.getByRole("button", { name: "set-input" }));

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Formatear" }));
    });
    expect(screen.getByTestId("output-label")).toHaveTextContent("B — Salida · Formatear");

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Minificar" }));
    });
    expect(screen.getByTestId("output-label")).toHaveTextContent("B — Salida · Minificar");
  });
});
