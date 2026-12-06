import { type ReactNode } from "react";
import { Container } from "@/components/common/Container";
import { cn } from "@/utils/cn";
import type { IconName } from "@/components/common/Icon";

interface PanelProps {
  title: string;
  icon: IconName;
  actions?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /**
   * `input` / `output` render an editor panel: sunken surface, mono "A — Input" style
   * label, and for `output` a 3px primary top border plus actions as a link row below.
   */
  editor?: "input" | "output";
}

export function Panel({ title, icon, actions, children, footer, editor }: PanelProps) {
  return (
    <Container
      title={title}
      icon={icon}
      actions={actions}
      actionsBelow={editor === "output"}
      footer={footer}
      variant="panel"
      titleStyle={editor ? "label" : "heading"}
      className={cn(
        editor && "bg-surface-sunken",
        editor === "output" && "border-t-[3px] border-t-primary",
      )}
    >
      {children}
    </Container>
  );
}
