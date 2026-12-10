import { useEffect } from "react";
import { describe, it, expect, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { CommandRegistryProvider } from "@/context/CommandRegistryContext";
import { useRegisteredCommands } from "@/hooks/useRegisteredCommands";
import { JsonPlayground } from "./JsonPlayground";

// The editor stack is irrelevant here: only the registry contract and the tips modal matter.
vi.mock("../GenericPlayground", () => ({
  GenericPlayground: ({ renderModals }: { renderModals?: () => React.ReactNode[] }) => (
    <div>{renderModals?.()}</div>
  ),
}));

const holder: { commands: readonly { id: string; group: string; run: () => void }[] } = {
  commands: [],
};
function Reader() {
  const commands = useRegisteredCommands();
  useEffect(() => {
    holder.commands = commands;
  });
  return <p data-testid="ids">{commands.map((c) => c.id).join(",")}</p>;
}

describe("JsonPlayground palette commands", () => {
  it("registers the tips command as an app command and opens the tips modal on run", () => {
    const { unmount } = render(
      <CommandRegistryProvider>
        <JsonPlayground />
        <Reader />
      </CommandRegistryProvider>,
    );
    expect(screen.getByTestId("ids")).toHaveTextContent("app:tips");
    const tips = holder.commands.find((c) => c.id === "app:tips");
    expect(tips?.group).toBe("app");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    act(() => tips?.run());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    unmount();
  });

  it("removes the tips command when the playground unmounts", () => {
    const tree = (withJson: boolean) => (
      <CommandRegistryProvider>
        {withJson && <JsonPlayground />}
        <Reader />
      </CommandRegistryProvider>
    );
    const { rerender } = render(tree(true));
    expect(screen.getByTestId("ids")).toHaveTextContent("app:tips");
    rerender(tree(false));
    expect(screen.getByTestId("ids")).toBeEmptyDOMElement();
  });
});
