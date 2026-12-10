import { describe, it, expect, vi } from "vitest";
import { act, render, renderHook } from "@testing-library/react";
import { use, useEffect, type ReactNode } from "react";
import { CommandRegistryProvider } from "./CommandRegistryContext";
import { CommandRegistryActionsContext, RegisteredCommandsContext } from "./commandRegistry.context";
import type { Command } from "@/types/command";

const cmd = (id: string, group: Command["group"] = "actions"): Command => ({
  id,
  group,
  label: id,
  run: vi.fn(),
});

function useBoth() {
  return {
    actions: use(CommandRegistryActionsContext),
    commands: use(RegisteredCommandsContext),
  };
}

const wrapper = ({ children }: { children: ReactNode }) => (
  <CommandRegistryProvider>{children}</CommandRegistryProvider>
);

describe("CommandRegistryProvider", () => {
  it("registers, replaces and unregisters commands per source", () => {
    const { result } = renderHook(useBoth, { wrapper });
    expect(result.current.commands).toEqual([]);

    act(() => result.current.actions.register("a", [cmd("action:one")]));
    expect(result.current.commands.map((c) => c.id)).toEqual(["action:one"]);

    act(() => result.current.actions.register("a", [cmd("action:two")]));
    expect(result.current.commands.map((c) => c.id)).toEqual(["action:two"]);

    act(() => result.current.actions.unregister("a"));
    expect(result.current.commands).toEqual([]);
  });

  it("keeps commands from two sources side by side", () => {
    const { result } = renderHook(useBoth, { wrapper });
    act(() => {
      result.current.actions.register("a", [cmd("action:one")]);
      result.current.actions.register("b", [cmd("app:two", "app")]);
    });
    expect(result.current.commands.map((c) => c.id)).toEqual(["action:one", "app:two"]);

    act(() => result.current.actions.unregister("a"));
    expect(result.current.commands.map((c) => c.id)).toEqual(["app:two"]);
  });

  it("keeps stable action identities and list reference when unregistering an unknown source", () => {
    const { result } = renderHook(useBoth, { wrapper });
    const firstActions = result.current.actions;
    const firstCommands = result.current.commands;
    act(() => result.current.actions.unregister("missing"));
    expect(result.current.actions).toBe(firstActions);
    expect(result.current.commands).toBe(firstCommands);
    act(() => result.current.actions.register("a", [cmd("action:one")]));
    expect(result.current.actions).toBe(firstActions);
  });

  it("falls back to no-op actions and an empty list without a provider", () => {
    const { result } = renderHook(useBoth);
    expect(result.current.commands).toEqual([]);
    expect(() => {
      result.current.actions.register("a", [cmd("action:one")]);
      result.current.actions.unregister("a");
    }).not.toThrow();
  });

  it("does not re-render a registrant when the registry changes", () => {
    let registrantRenders = 0;
    function Registrant() {
      const { register, unregister } = use(CommandRegistryActionsContext);
      registrantRenders++;
      useEffect(() => {
        register("r", [cmd("action:one")]);
        return () => unregister("r");
      }, [register, unregister]);
      return null;
    }
    function Other({ n }: { n: number }) {
      const { register } = use(CommandRegistryActionsContext);
      useEffect(() => {
        register("o", [cmd(`action:other-${n}`)]);
      }, [register, n]);
      return null;
    }
    // Same element each time, so React can bail out unless context actually changes.
    const registrant = <Registrant />;
    const tree = (n: number) => (
      <CommandRegistryProvider>
        {registrant}
        <Other n={n} />
      </CommandRegistryProvider>
    );
    const { rerender } = render(tree(0));
    const before = registrantRenders;
    rerender(tree(1));
    rerender(tree(2));
    expect(registrantRenders).toBe(before);
  });
});
