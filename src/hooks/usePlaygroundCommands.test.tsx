import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { use, type ReactNode } from "react";
import { CommandRegistryProvider } from "@/context/CommandRegistryContext";
import { RegisteredCommandsContext } from "@/context/commandRegistry.context";
import { usePlaygroundCommands, type PlaygroundCommandsParams } from "./usePlaygroundCommands";

const wrapper = ({ children }: { children: ReactNode }) => (
  <CommandRegistryProvider>{children}</CommandRegistryProvider>
);

function setup(initial: PlaygroundCommandsParams) {
  let publishes = 0;
  let last: unknown;
  const hook = renderHook(
    (params: PlaygroundCommandsParams) => {
      usePlaygroundCommands(params);
      const commands = use(RegisteredCommandsContext);
      if (commands !== last) {
        last = commands;
        publishes++;
      }
      return commands;
    },
    { wrapper, initialProps: initial },
  );
  return { ...hook, publishes: () => publishes };
}

const base = (): PlaygroundCommandsParams => ({
  sourceId: "json",
  onFormat: vi.fn(),
  onCopyOutput: vi.fn(),
  onClearInput: vi.fn(),
  onOpenConfig: vi.fn(),
  onOpenShortcuts: vi.fn(),
  onOpenDiff: vi.fn(),
});

const ids = (commands: readonly { id: string }[]) => commands.map((c) => c.id);

describe("usePlaygroundCommands", () => {
  it("registers only what the engine supports (css: no clean, no execute)", () => {
    const { result } = setup({ ...base(), onMinify: vi.fn() });
    expect(ids(result.current)).toEqual([
      "action:format",
      "action:minify",
      "action:copy-output",
      "action:clear-input",
      "action:diff",
      "app:config",
      "app:shortcuts",
    ]);
  });

  it("adds clean for json and execute for js", () => {
    const json = setup({ ...base(), onMinify: vi.fn(), onClean: vi.fn() });
    expect(ids(json.result.current)).toContain("action:clean");
    expect(ids(json.result.current)).not.toContain("action:execute");

    const js = setup({ ...base(), onExecute: vi.fn() });
    expect(ids(js.result.current)[0]).toBe("action:execute");
    expect(ids(js.result.current)).not.toContain("action:clean");
  });

  it("groups transforms and output actions as actions, config and shortcuts as app", () => {
    const { result } = setup(base());
    const group = (id: string) => result.current.find((c) => c.id === id)?.group;
    expect(group("action:format")).toBe("actions");
    expect(group("action:diff")).toBe("actions");
    expect(group("app:config")).toBe("app");
    expect(group("app:shortcuts")).toBe("app");
  });

  it("disables transform actions while processing and re-publishes live", () => {
    const { result, rerender } = setup({ ...base(), onMinify: vi.fn(), onClean: vi.fn() });
    const disabled = () =>
      Object.fromEntries(result.current.map((c) => [c.id, c.disabled === true]));
    expect(disabled()["action:format"]).toBe(false);

    rerender({ ...base(), onMinify: vi.fn(), onClean: vi.fn(), isProcessing: true });
    const d = disabled();
    expect(d["action:format"]).toBe(true);
    expect(d["action:minify"]).toBe(true);
    expect(d["action:clean"]).toBe(true);
    expect(d["action:copy-output"]).toBe(false);
    expect(d["app:config"]).toBe(false);
  });

  it("disables copy output while there is no output, like the editor's copy button", () => {
    const { result, rerender } = setup({ ...base(), hasOutput: false });
    const disabled = (id: string) => result.current.find((c) => c.id === id)?.disabled === true;
    expect(disabled("action:copy-output")).toBe(true);
    expect(disabled("action:clear-input")).toBe(false);
    expect(disabled("action:diff")).toBe(false);

    rerender({ ...base(), hasOutput: true });
    expect(disabled("action:copy-output")).toBe(false);
  });

  it("runs the latest handler after a rerender without re-publishing", () => {
    const first = base();
    const { result, rerender, publishes } = setup(first);
    const before = publishes();

    const second = { ...first, onFormat: vi.fn() };
    rerender(second);

    expect(publishes()).toBe(before);
    result.current.find((c) => c.id === "action:format")?.run();
    expect(second.onFormat).toHaveBeenCalledTimes(1);
    expect(first.onFormat).not.toHaveBeenCalled();
  });

  it("attaches the existing shortcut id of each command as its hint", () => {
    const { result } = setup({
      ...base(),
      onMinify: vi.fn(),
      onClean: vi.fn(),
      onExecute: vi.fn(),
    });
    expect(Object.fromEntries(result.current.map((c) => [c.id, c.shortcut]))).toEqual({
      "action:execute": "execute",
      "action:format": "format",
      "action:minify": "minify",
      "action:clean": "clean",
      "action:copy-output": "copyOutput",
      "action:clear-input": "clearInput",
      "action:diff": "openDiff",
      "app:config": "openConfig",
      "app:shortcuts": "openShortcuts",
    });
  });
});
