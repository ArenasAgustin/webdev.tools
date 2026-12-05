import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";

export interface ToolNavItem {
  id: string;
  name: string;
  href: string;
}

interface ToolNavProps {
  items: readonly ToolNavItem[];
  currentId?: string;
  ariaLabel: string;
  className?: string;
}

/** Tool links for the header. The current tool carries aria-current="page". */
export function ToolNav({ items, currentId, ariaLabel, className }: ToolNavProps) {
  return (
    <nav aria-label={ariaLabel} className={cn("overflow-x-auto scrollbar-thin", className)}>
      <ul className="flex items-stretch gap-md">
        {items.map((item) => {
          const isCurrent = item.id === currentId;
          return (
            <li key={item.id} className="shrink-0">
              <Link
                to={item.href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-target items-center border-b-2 px-1 font-sans text-body transition-colors",
                  isCurrent
                    ? "border-primary font-bold text-text"
                    : "border-transparent text-text-muted hover:text-text",
                )}
              >
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
