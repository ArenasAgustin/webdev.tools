import { type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { Icon, type IconName } from "@/components/common/Icon";

interface ContainerProps {
  title: string;
  icon: IconName;
  actions?: ReactNode;
  /** Render the actions below the content as a link row instead of in the header. */
  actionsBelow?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  variant?: "panel" | "modal";
  /** `heading` is the default section title; `label` is the mono "A — Input" editor label. */
  titleStyle?: "heading" | "label";
  className?: string;
}

/**
 * Base container component for panels and modals
 * Provides consistent header, content area, and footer structure
 */
export function Container({
  title,
  icon,
  actions,
  actionsBelow = false,
  children,
  footer,
  variant = "panel",
  titleStyle = "heading",
  className = "",
}: ContainerProps) {
  const baseClasses = "rounded p-3 sm:p-4 border border-line flex flex-col min-w-0 h-full";

  const variantClasses = {
    panel: "bg-surface min-h-0",
    modal: "bg-surface fixed inset-0 m-4 z-[9999]",
  };

  const containerClass = cn(baseClasses, variantClasses[variant], className);
  const headerActions = actions != null && !actionsBelow;
  const belowActions = actions != null && actionsBelow;

  return (
    <section
      className={containerClass}
      role={variant === "modal" ? "dialog" : undefined}
      aria-modal={variant === "modal" ? "true" : undefined}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        {titleStyle === "label" ? (
          <h2 className="font-mono text-label text-text-subtle">{title}</h2>
        ) : (
          <h2 className="font-sans text-heading text-text flex items-center gap-2">
            <Icon name={icon} className="text-text-subtle" />
            {title}
          </h2>
        )}
        {headerActions ? <div className="flex gap-2">{actions}</div> : null}
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 w-full">{children}</div>

      {belowActions ? <div className="mt-2 flex flex-wrap gap-2">{actions}</div> : null}

      {/* Footer */}
      {footer != null ? <div className="mt-2 text-xs h-4">{footer}</div> : null}
    </section>
  );
}
