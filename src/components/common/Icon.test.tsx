import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Icon, type IconName } from "./Icon";
import { CUSTOM_PATHS } from "./icons/customPaths";
import { LUCIDE_PATHS } from "./icons/lucidePaths";

describe("Icon", () => {
  it("renders a decorative stroke svg sized to the font by default", () => {
    const { container } = render(<Icon name="copy" className="text-xl" />);
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("width", "1em");
    expect(svg).toHaveAttribute("stroke", "currentColor");
    expect(svg).toHaveAttribute("fill", "none");
    expect(svg).toHaveClass("text-xl");
    expect(svg?.querySelectorAll("rect, path")).toHaveLength(2);
  });

  it("exposes an accessible name when a label is given", () => {
    const { getByRole } = render(<Icon name="warning" label="Warning" />);
    expect(getByRole("img", { name: "Warning" })).toBeInTheDocument();
  });

  it("spins when spin is set", () => {
    const { container } = render(<Icon name="spinner" spin />);
    expect(container.querySelector("svg")).toHaveClass("animate-spin");
  });

  it.each(Object.keys(CUSTOM_PATHS) as IconName[])(
    "renders the in-house %s mark with the same stroke style",
    (name) => {
      const { container } = render(<Icon name={name} />);
      const svg = container.querySelector("svg");
      expect(svg).toHaveAttribute("stroke", "currentColor");
      expect(svg?.children.length).toBeGreaterThan(0);
    },
  );

  it("keeps lucide and in-house names disjoint", () => {
    const overlap = Object.keys(CUSTOM_PATHS).filter((name) => name in LUCIDE_PATHS);
    expect(overlap).toEqual([]);
  });
});
