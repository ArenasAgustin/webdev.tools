import { describe, it, expect, vi } from "vitest";
import { render, renderHook, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { CommandRegistryProvider } from "@/context/CommandRegistryContext";
import { useRegisterCommands } from "./useRegisterCommands";
import { useRegisteredCommands } from "./useRegisteredCommands";
import type { Command } from "@/types/command";

const cmd = (id: string): Command => ({ id, group: "actions", label: id, run: vi.fn() });

const wrapper = ({ children }: { children: ReactNode }) => (
  <CommandRegistryProvider>{children}</CommandRegistryProvider>
);

const ONE = [cmd("action:one")];

function Registrant({ commands }: { commands: readonly Command[] }) {
  useRegisterCommands("src", commands);
  return null;
}

function Reader() {
  return <p data-testid="ids">{useRegisteredCommands().map((c) => c.id).join(",")}</p>;
}

describe("useRegisterCommands / useRegisteredCommands", () => {
  it("publishes commands on mount", () => {
    const { result } = renderHook(
      () => {
        useRegisterCommands("src", ONE);
        return useRegisteredCommands();
      },
      { wrapper },
    );
    expect(result.current.map((c) => c.id)).toEqual(["action:one"]);
  });

  it("removes the source's commands when the registrant unmounts", () => {
    const tree = (withRegistrant: boolean) => (
      <CommandRegistryProvider>
        {withRegistrant && <Registrant commands={ONE} />}
        <Reader />
      </CommandRegistryProvider>
    );
    const { rerender } = render(tree(true));
    expect(screen.getByTestId("ids")).toHaveTextContent("action:one");
    rerender(tree(false));
    expect(screen.getByTestId("ids")).toBeEmptyDOMElement();
  });

  it("replaces a source's commands when the memoized array changes", () => {
    const tree = (commands: readonly Command[]) => (
      <CommandRegistryProvider>
        <Registrant commands={commands} />
        <Reader />
      </CommandRegistryProvider>
    );
    const { rerender } = render(tree(ONE));
    rerender(tree([cmd("action:two")]));
    expect(screen.getByTestId("ids")).toHaveTextContent("action:two");
  });

  it("is a no-op without a provider", () => {
    const { result } = renderHook(() => {
      useRegisterCommands("src", ONE);
      return useRegisteredCommands();
    });
    expect(result.current).toEqual([]);
  });
});
