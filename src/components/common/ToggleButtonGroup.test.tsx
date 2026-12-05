import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ToggleButtonGroup } from "./ToggleButtonGroup";

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
] as const;

describe("ToggleButtonGroup", () => {
  describe("pressed state", () => {
    it("marks only the selected option as pressed", () => {
      render(<ToggleButtonGroup options={options} value="b" onChange={vi.fn()} />);
      expect(screen.getByRole("button", { name: "Alpha", pressed: false })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Beta", pressed: true })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Gamma", pressed: false })).toBeInTheDocument();
    });

    it("moves the pressed state on rerender", () => {
      const { rerender } = render(
        <ToggleButtonGroup options={options} value="a" onChange={vi.fn()} />,
      );
      rerender(<ToggleButtonGroup options={options} value="c" onChange={vi.fn()} />);
      expect(screen.getByRole("button", { name: "Gamma", pressed: true })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Alpha", pressed: false })).toBeInTheDocument();
    });

    it("renders every button with type=button", () => {
      render(<ToggleButtonGroup options={options} value="a" onChange={vi.fn()} />);
      for (const button of screen.getAllByRole("button")) {
        expect(button).toHaveAttribute("type", "button");
      }
    });
  });

  describe("onChange", () => {
    it("calls onChange with the string value", () => {
      const onChange = vi.fn();
      render(<ToggleButtonGroup options={options} value="a" onChange={onChange} />);
      fireEvent.click(screen.getByRole("button", { name: "Beta" }));
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith("b");
    });

    it("calls onChange with the numeric value without coercion", () => {
      const onChange = vi.fn();
      render(
        <ToggleButtonGroup
          options={[
            { value: 1, label: "One" },
            { value: 2, label: "Two" },
          ]}
          value={1}
          onChange={onChange}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Two" }));
      expect(onChange).toHaveBeenCalledWith(2);
    });
  });

  describe("group accessible name", () => {
    it("sets aria-label on the group", () => {
      render(<ToggleButtonGroup options={options} value="a" onChange={vi.fn()} ariaLabel="Mode" />);
      expect(screen.getByRole("group", { name: "Mode" })).toBeInTheDocument();
    });

    it("omits aria-label when not provided", () => {
      render(<ToggleButtonGroup options={options} value="a" onChange={vi.fn()} />);
      expect(screen.getByRole("group")).not.toHaveAttribute("aria-label");
    });
  });

  describe("ReactNode labels", () => {
    it("renders a ReactNode label and exposes its accessible name", () => {
      render(
        <ToggleButtonGroup
          options={[
            { value: "auto", label: <span>Auto (JSON)</span> },
            { value: "x", label: "Other" },
          ]}
          value="auto"
          onChange={vi.fn()}
        />,
      );
      expect(screen.getByRole("button", { name: /auto/i })).toBeInTheDocument();
      expect(screen.getByText("Auto (JSON)").tagName).toBe("SPAN");
    });
  });

  describe("default variant", () => {
    it("marks the selected option with the primary border and keeps 44px targets", () => {
      render(<ToggleButtonGroup options={options} value="a" onChange={vi.fn()} />);
      const active = screen.getByRole("button", { name: "Alpha" });
      const inactive = screen.getByRole("button", { name: "Beta" });
      expect(active).toHaveClass("border-primary", "min-h-target");
      expect(inactive).toHaveClass("border-line-strong", "min-h-target");
      expect(inactive).not.toHaveClass("border-primary");
    });

    it("lets activeClassName and inactiveClassName override the variant", () => {
      render(
        <ToggleButtonGroup
          options={options}
          value="a"
          onChange={vi.fn()}
          activeClassName="x-active"
          inactiveClassName="x-inactive"
        />,
      );
      const active = screen.getByRole("button", { name: "Alpha" });
      const inactive = screen.getByRole("button", { name: "Beta" });
      expect(active).toHaveClass("x-active");
      expect(active).not.toHaveClass("border-primary");
      expect(inactive).toHaveClass("x-inactive");
      expect(inactive).not.toHaveClass("border-line-strong");
    });
  });

  describe("segmented variant", () => {
    it("uses wider padding than the default variant with the same state tokens", () => {
      render(
        <ToggleButtonGroup options={options} value="a" onChange={vi.fn()} variant="segmented" />,
      );
      const active = screen.getByRole("button", { name: "Alpha" });
      const inactive = screen.getByRole("button", { name: "Beta" });
      expect(active).toHaveClass("px-lg", "border-primary");
      expect(inactive).toHaveClass("px-lg", "border-line-strong");
    });
  });

  describe("focus visibility", () => {
    it.each(["default", "segmented"] as const)(
      "relies on the global focus style (no per-component ring) in %s variant",
      (variant) => {
        render(
          <ToggleButtonGroup options={options} value="a" onChange={vi.fn()} variant={variant} />,
        );
        for (const button of screen.getAllByRole("button")) {
          expect(button.className).not.toMatch(/ring-/);
        }
      },
    );
  });
});
