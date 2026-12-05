import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Button } from "./Button";

describe("Button", () => {
  it("renders children and fires onClick", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Run</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("defaults to type=button", () => {
    render(<Button>Run</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("does not fire onClick when disabled", () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Run
      </Button>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it.each(["primary", "secondary", "danger", "link"] as const)(
    "exposes the %s variant without legacy colors",
    (variant) => {
      render(<Button variant={variant}>Run</Button>);
      const cls = screen.getByRole("button").className;
      expect(cls).not.toMatch(/blue-|green-|purple-|cyan-|orange-|red-|backdrop/);
      expect(screen.getByRole("button")).toHaveAttribute("data-variant", variant);
    },
  );

  it("paints only the primary variant with the primary token", () => {
    const { rerender } = render(<Button variant="primary">Run</Button>);
    expect(screen.getByRole("button").className).toContain("bg-primary");
    rerender(<Button variant="secondary">Run</Button>);
    expect(screen.getByRole("button").className).not.toContain("bg-primary");
  });

  it("keeps a 44px touch target", () => {
    render(<Button>Run</Button>);
    expect(screen.getByRole("button").className).toContain("min-h-target");
  });
});
