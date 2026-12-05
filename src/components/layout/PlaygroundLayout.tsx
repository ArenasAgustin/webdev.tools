import type { ReactNode } from "react";

interface PlaygroundLayoutProps {
  editors: ReactNode;
  toolbar: ReactNode;
  panel?: ReactNode;
}

/**
 * Tool layout: a fixed 17rem action column on the left, editors take the rest.
 * Below 1024px everything stacks with the action row on top. The toolbar comes first
 * in the DOM so tab order goes actions -> editors.
 */
export function PlaygroundLayout({ editors, toolbar, panel }: PlaygroundLayoutProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-gutter lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="min-w-0">{toolbar}</div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-md">
        {editors}
        {panel}
      </div>
    </div>
  );
}
