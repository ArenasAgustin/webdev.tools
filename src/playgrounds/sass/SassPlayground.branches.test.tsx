import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
  compile: vi.fn(),
  minify: vi.fn(),
  format: vi.fn(),
  download: vi.fn(),
}));

vi.mock("@/hooks/useToast", () => ({ useToast: () => mocks.toast }));
vi.mock("@/services/sass/worker", () => ({
  compileSassAsync: mocks.compile,
  minifySassAsync: mocks.minify,
  formatSassAsync: mocks.format,
}));
vi.mock("@/services/sass/workerClient", () => ({ sassWorkerAdapter: { preload: vi.fn() } }));
vi.mock("@/utils/download", () => ({ downloadFile: mocks.download }));
vi.mock("@/components/editor/GenericEditors", () => ({
  GenericEditors: (props: {
    input: string;
    output: string;
    error: string | null;
    language: string;
    outputIdleLabel: string;
    onInputChange: (value: string) => void;
    onDownloadInput: () => void;
    onDownloadOutput: () => void;
  }) => (
    <div>
      <p data-testid="input">{props.input}</p>
      <p data-testid="output">{props.output}</p>
      <p data-testid="error">{props.error}</p>
      <p data-testid="language">{props.language}</p>
      <p>{props.outputIdleLabel}</p>
      <button onClick={() => props.onInputChange("a{b{top:0}}")}>set-input</button>
      <button onClick={() => props.onInputChange("")}>set-empty</button>
      <button onClick={props.onDownloadInput}>download-input</button>
      <button onClick={props.onDownloadOutput}>download-output</button>
    </div>
  ),
}));

import { SassPlayground } from "./SassPlayground";

const click = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
    await Promise.resolve();
  });
};
const text = (id: string) => screen.getByTestId(id).textContent;

describe("SassPlayground", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const stored = new Map<string, string>();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
        removeItem: (key: string) => stored.delete(key),
        clear: () => stored.clear(),
      },
    });
    mocks.compile.mockResolvedValue({ ok: true, value: "a b {\n  top: 0;\n}" });
    mocks.minify.mockResolvedValue({ ok: true, value: "a b{top:0}" });
    mocks.format.mockResolvedValue({ ok: true, value: "a {\n  b {\n    top: 0;\n  }\n}" });
  });

  it("compiles the input and downloads it as CSS", async () => {
    render(<SassPlayground />);
    expect(screen.getByText("Compilá, formateá o minificá para ver un resultado")).toBeInTheDocument();

    await click("set-input");
    await click(/^Compilar/);

    expect(mocks.compile).toHaveBeenLastCalledWith("a{b{top:0}}", "scss");
    expect(text("output")).toBe("a b {\n  top: 0;\n}");
    expect(mocks.toast.success).toHaveBeenCalledWith("SCSS compilado correctamente");

    await click("download-output");
    expect(mocks.download).toHaveBeenLastCalledWith("a b {\n  top: 0;\n}", "output.css", "text/css");
  });

  it("minifies to CSS, and downloads formatted code with its own extension", async () => {
    render(<SassPlayground />);
    await click("set-input");

    await click(/^Minificar/);
    expect(text("output")).toBe("a b{top:0}");
    await click("download-output");
    expect(mocks.download.mock.lastCall?.[1]).toBe("output.css");

    await click(/^Formatear/);
    expect(mocks.format).toHaveBeenCalledWith("a{b{top:0}}", "scss", 2);
    await click("download-output");
    expect(mocks.download.mock.lastCall?.[1]).toBe("output.scss");
  });

  it("shows the compile error and drops the previous output", async () => {
    render(<SassPlayground />);
    await click("set-input");
    await click(/^Compilar/);

    mocks.compile.mockResolvedValue({ ok: false, error: { message: "Undefined variable." } });
    await click(/^Compilar/);

    expect(text("output")).toBe("");
    expect(text("error")).toBe("Undefined variable.");
    expect(mocks.toast.error).toHaveBeenCalledWith("Undefined variable.");
  });

  it("does not compile an empty input", async () => {
    render(<SassPlayground />);
    await click("set-empty");
    mocks.compile.mockClear();
    await click(/^Compilar/);

    expect(mocks.compile).not.toHaveBeenCalled();
    expect(mocks.toast.error).toHaveBeenCalledWith("No hay SCSS para procesar");
  });

  it("switches dialect with its own example, editor language and file names", async () => {
    const { unmount } = render(<SassPlayground />);
    expect(text("language")).toBe("scss");
    expect(text("input")).toContain("@mixin card");

    await click("Less");
    expect(text("language")).toBe("less");
    expect(text("input")).toContain(".card-base(");
    await click("download-input");
    expect(mocks.download.mock.lastCall?.[1]).toBe("styles.less");
    await click(/^Compilar/);
    expect(mocks.compile.mock.lastCall?.[1]).toBe("less");

    await click("Sass");
    expect(text("language")).toBe("plaintext");

    unmount();
    render(<SassPlayground />);
    expect(screen.getByRole("button", { name: "Sass" })).toHaveAttribute("aria-pressed", "true");
  });
});
