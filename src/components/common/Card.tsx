import { type ReactNode, memo } from "react";
import { cn } from "@/utils/cn";
import { Icon, type IconName } from "@/components/common/Icon";

interface CardProps {
  title?: string;
  icon?: IconName;
  children: ReactNode;
  className?: string;
  headerClassName?: string;
  titleClassName?: string;
}

/**
 * Reusable card component for modal sections
 */
export const Card = memo(function Card({
  title,
  icon,
  children,
  className = "",
  headerClassName = "",
  titleClassName = "",
}: CardProps) {
  return (
    <div className={cn("border border-line bg-surface rounded p-3", className)}>
      {title && (
        <h4 className={cn("font-bold mb-2 flex items-center gap-2 text-text", headerClassName)}>
          {icon && <Icon name={icon} />}
          <span className={titleClassName}>{title}</span>
        </h4>
      )}
      {children}
    </div>
  );
});
