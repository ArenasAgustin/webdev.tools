import { describe, it, expect } from "vitest";
import { renderWithI18n } from "@/test/test-utils";
import { Panel } from "./Panel";

describe("Panel", () => {
  it("renders title and children", () => {
    const { getByText } = renderWithI18n(
      <Panel title="CSS Editor" icon="code">
        <div>Editor content</div>
      </Panel>,
    );

    expect(getByText("CSS Editor")).toBeInTheDocument();
    expect(getByText("Editor content")).toBeInTheDocument();
  });

  it("renders actions when provided", () => {
    const { getByText } = renderWithI18n(
      <Panel title="Test" icon="code" actions={<button>Copy</button>}>
        content
      </Panel>,
    );

    expect(getByText("Copy")).toBeInTheDocument();
  });

  it("renders footer when provided", () => {
    const { getByText } = renderWithI18n(
      <Panel title="Test" icon="code" footer={<span>3 líneas</span>}>
        content
      </Panel>,
    );

    expect(getByText("3 líneas")).toBeInTheDocument();
  });

  it("does not render dialog role (panel variant)", () => {
    const { queryByRole } = renderWithI18n(
      <Panel title="Test" icon="code">
        content
      </Panel>,
    );

    expect(queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders an output editor panel with the primary top border and actions below", () => {
    const { getByRole, getByText } = renderWithI18n(
      <Panel title="B — Salida" icon="terminal" editor="output" actions={<button>Copy</button>}>
        content
      </Panel>,
    );

    const section = getByRole("heading", { name: "B — Salida" }).closest("section")!;
    expect(section.className).toContain("border-t-primary");
    expect(section.className).toContain("bg-surface-sunken");
    // Actions come after the content, not in the header
    expect(getByText("content").compareDocumentPosition(getByText("Copy"))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("renders an input editor panel without the output emphasis", () => {
    const { getByRole } = renderWithI18n(
      <Panel title="A — Entrada" icon="code" editor="input">
        content
      </Panel>,
    );

    const section = getByRole("heading", { name: "A — Entrada" }).closest("section")!;
    expect(section.className).toContain("bg-surface-sunken");
    expect(section.className).not.toContain("border-t-primary");
  });
});
