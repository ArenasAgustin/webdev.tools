import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export type ToggleButtonGroupVariant = "default" | "segmented";

export interface ToggleOption<T extends string | number> {
  value: T;
  label: ReactNode;
}

export interface ToggleButtonGroupProps<T extends string | number> {
  options: readonly ToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: ToggleButtonGroupVariant;
  /** Accessible name for the `role="group"` container. */
  ariaLabel?: string;
  /** Overrides the variant's active classes. */
  activeClassName?: string;
  /** Overrides the variant's inactive classes. */
  inactiveClassName?: string;
}

interface VariantClasses {
  active: string;
  inactive: string;
}

// Selected state: primary border + surface fill + bold text (state is also exposed through
// aria-pressed). Focus uses the single global :focus-visible outline.
const BASE = "min-h-target rounded border transition-colors";
const ACTIVE = "border-primary bg-surface text-text font-bold";
const INACTIVE = "border-line-strong text-text-muted hover:text-text hover:bg-surface";

const VARIANT_CLASSES = {
  default: {
    active: `flex-1 px-md ${BASE} ${ACTIVE}`,
    inactive: `flex-1 px-md ${BASE} ${INACTIVE}`,
  },
  segmented: {
    active: `px-lg ${BASE} ${ACTIVE}`,
    inactive: `px-lg ${BASE} ${INACTIVE}`,
  },
} as const satisfies Record<ToggleButtonGroupVariant, VariantClasses>;

export function ToggleButtonGroup<T extends string | number>({
  options,
  value,
  onChange,
  variant = "default",
  ariaLabel,
  activeClassName,
  inactiveClassName,
}: ToggleButtonGroupProps<T>) {
  const classes = VARIANT_CLASSES[variant];

  return (
    <div className="flex gap-2" role="group" aria-label={ariaLabel}>
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              isActive
                ? (activeClassName ?? classes.active)
                : (inactiveClassName ?? classes.inactive),
            )}
            aria-pressed={isActive}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
