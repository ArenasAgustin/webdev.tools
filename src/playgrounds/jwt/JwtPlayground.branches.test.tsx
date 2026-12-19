import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { encodeText } from "@/playgrounds/base64/base64.utils";

const { toast, writeText } = vi.hoisted(() => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
  writeText: vi.fn(),
}));
vi.mock("@/hooks/useToast", () => ({ useToast: () => toast }));
vi.mock("@/hooks/useRegisterCommands", () => ({ useRegisterCommands: vi.fn() }));

import { JwtPlayground } from "./JwtPlayground";

const encode = (value: object) => encodeText(JSON.stringify(value)).replace(/=+$/, "");
const tokenWith = (payload: object, signature = "c2ln") =>
  `${encode({ alg: "HS256" })}.${encode(payload)}.${signature}`;

const tokenInput = () => screen.getByLabelText<HTMLTextAreaElement>("Token");
const enter = (value: string) => fireEvent.change(tokenInput(), { target: { value } });
const NOW = new Date("2026-01-01T00:00:00Z");
const seconds = (offset: number) => NOW.getTime() / 1000 + offset;

describe("JwtPlayground", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date", "setInterval", "clearInterval"] });
    vi.clearAllMocks();
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  });
  afterEach(() => vi.useRealTimers());

  it("decodes the example and says the signature is not verified", () => {
    render(<JwtPlayground />);
    expect(screen.getByLabelText<HTMLTextAreaElement>("Header").value).toContain('"alg": "HS256"');
    expect(screen.getByLabelText<HTMLTextAreaElement>("Payload").value).toContain("Ana Pérez");
    expect(screen.getByRole("status")).toHaveTextContent("Vigente según sus fechas");
    expect(screen.getByText(/La firma no se verifica/)).toBeInTheDocument();
    expect(screen.getByText("exp")).toBeInTheDocument();
  });

  it("turns expired while the page is open", () => {
    render(<JwtPlayground />);
    enter(tokenWith({ exp: seconds(2) }));
    expect(screen.getByRole("status")).toHaveTextContent("Vigente según sus fechas");

    act(() => void vi.advanceTimersByTime(2000));
    expect(screen.getByRole("status")).toHaveTextContent("Vencido");
  });

  it.each([
    [{ nbf: seconds(60) }, "Todavía no es válido"],
    [{ sub: "1" }, "Sin fecha de vencimiento"],
    [{ exp: "soon" }, "Fechas inválidas"],
  ])("reports the status of %j", (payload, text) => {
    render(<JwtPlayground />);
    enter(tokenWith(payload));
    expect(screen.getByRole("status")).toHaveTextContent(text);
  });

  it("warns about an unsigned token", () => {
    render(<JwtPlayground />);
    enter(tokenWith({}, ""));
    expect(screen.getByText(/no tiene firma/)).toBeInTheDocument();
  });

  it("explains an invalid token and hides the previous result", () => {
    render(<JwtPlayground />);
    enter("nope");
    expect(screen.getByRole("alert")).toHaveTextContent("tres partes");
    expect(tokenInput()).toHaveAttribute("aria-invalid", "true");
    expect(screen.queryByLabelText("Payload")).not.toBeInTheDocument();
  });

  it("clears the input without showing an error", () => {
    render(<JwtPlayground />);
    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(tokenInput().value).toBe("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("copies the payload and reports a failure", async () => {
    render(<JwtPlayground />);
    enter(tokenWith({ a: 1 }));
    const button = screen.getByRole("button", { name: "Copiar payload" });
    await act(async () => fireEvent.click(button));
    expect(writeText).toHaveBeenCalledWith('{\n  "a": 1\n}');
    expect(toast.success).toHaveBeenCalledWith("Copiado al portapapeles");

    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    writeText.mockRejectedValue(new Error("denied"));
    await act(async () => fireEvent.click(button));
    expect(toast.error).toHaveBeenCalledWith("No se pudo copiar al portapapeles");
  });

  it("never stores the token", () => {
    const setItem = vi.fn();
    vi.stubGlobal("localStorage", { getItem: () => null, setItem, removeItem: vi.fn(), clear: vi.fn() });
    const { unmount } = render(<JwtPlayground />);
    enter(tokenWith({ secret: 1 }));
    unmount();
    expect(setItem).not.toHaveBeenCalled();
    vi.unstubAllGlobals();

    render(<JwtPlayground />);
    expect(screen.getByLabelText<HTMLTextAreaElement>("Payload").value).toContain("Ana Pérez");
  });
});
