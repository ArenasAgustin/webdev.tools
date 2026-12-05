import type { ReactNode } from "react";

interface PlaygroundLayoutProps {
  editors: ReactNode;
  toolbar: ReactNode;
  panel?: ReactNode;
}

/**
 * 12-column tool layout: actions on the left (3 columns), editors on the right (9).
 * Below 1024px everything stacks with the action row on top. The toolbar comes first
 * in the DOM so tab order goes actions -> editors.
 */
export function PlaygroundLayout({ editors, toolbar, panel }: PlaygroundLayoutProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-gutter lg:grid lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-3">{toolbar}</div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-md lg:col-span-9">
        {editors}
        {panel}
      </div>
    </div>
  );
}
