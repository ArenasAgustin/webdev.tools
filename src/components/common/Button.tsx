import { type ReactNode, memo } from "react";
import { cn } from "@/utils/cn";
import type { ToolbarButtonVariant } from "@/types/toolbar";

/** `link` is the text-style action used under outputs (Copy, Download, ...). */
export type ButtonVariant = ToolbarButtonVariant | "link";

interface ButtonProps {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  "aria-label"?: string;
  title?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary border-primary font-bold hover:opacity-90",
  secondary: "bg-transparent text-text border-line-strong hover:bg-surface",
  danger: "bg-transparent text-danger border-line-strong hover:bg-surface",
  link: "bg-transparent text-text-muted border-transparent hover:text-text hover:underline underline-offset-4",
};

const sizeStyles = {
  sm: "px-3",
  md: "px-4",
};

export const Button = memo(function Button({
  variant = "secondary",
  size = "sm",
  onClick,
  children,
  className = "",
  type = "button",
  disabled = false,
  "aria-label": ariaLabel,
  title,
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      title={title}
      data-variant={variant}
      className={cn(
        "inline-flex min-h-target min-w-target items-center justify-center gap-2 rounded border font-sans text-action transition-colors",
        variantStyles[variant],
        sizeStyles[size],
        disabled && "opacity-50 cursor-not-allowed",
        className,
      )}
    >
      {children}
    </button>
  );
});
