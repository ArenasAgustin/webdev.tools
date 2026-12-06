import { createElement } from "react";
import { cn } from "@/utils/cn";
import { CUSTOM_PATHS } from "./icons/customPaths";
import { LUCIDE_PATHS } from "./icons/lucidePaths";
import type { IconNode } from "./icons/types";

/**
 * Every icon the app can show, all kept in the repo as SVG paths:
 * lucide's line icons plus our own marks drawn in the same style.
 */
const ICONS: Record<IconName, IconNode> = { ...LUCIDE_PATHS, ...CUSTOM_PATHS };

export type IconName = keyof typeof LUCIDE_PATHS | keyof typeof CUSTOM_PATHS;

export interface IconProps {
  name: IconName;
  className?: string;
  /** Rotates the icon continuously (loading states). */
  spin?: boolean;
  /** Accessible name. Without it the icon is decorative and hidden from assistive tech. */
  label?: string;
}

/**
 * Single entry point for icons. Icons inherit the surrounding font size (1em) and
 * text color, so call sites size and color them with text utilities.
 */
export function Icon({ name, className, spin = false, label }: IconProps) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-icon={name}
      className={cn("inline-block shrink-0 align-[-0.125em]", spin && "animate-spin", className)}
      {...a11y}
    >
      {ICONS[name].map(([tag, attrs]) =>
        // An element's own attributes are unique within one icon, so they make a stable key.
        createElement(tag, { key: `${tag}:${JSON.stringify(attrs)}`, ...attrs }),
      )}
    </svg>
  );
}
