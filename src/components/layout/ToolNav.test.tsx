import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ToolNav } from "./ToolNav";

const items = [
  { id: "json", name: "JSON", href: "/playground/json" },
  { id: "hash", name: "Hash", href: "/playground/hash" },
];

describe("ToolNav", () => {
  it("marks only the current tool with aria-current=page", () => {
    render(
      <MemoryRouter>
        <ToolNav items={items} currentId="json" ariaLabel="Herramientas" />
      </MemoryRouter>,
    );
    expect(screen.getByRole("navigation", { name: "Herramientas" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "JSON" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Hash" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Hash" })).toHaveAttribute("href", "/playground/hash");
  });

  it("marks nothing without a current tool", () => {
    render(
      <MemoryRouter>
        <ToolNav items={items} ariaLabel="Herramientas" />
      </MemoryRouter>,
    );
    expect(document.querySelector("[aria-current]")).toBeNull();
  });
});
