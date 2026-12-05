import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { SHORTCUT_KEYS, formatShortcut, type ShortcutId } from "./shortcuts";

/** Builds a keydown from an aria-keyshortcuts string such as "Control+Shift+F". */
function keydownFromAria(aria: string): KeyboardEvent {
  const parts = aria.split("+");
  // "Control+Shift+," -> last token is the literal key even when it is "+"-free punctuation
  const key = parts[parts.length - 1];
  const mods = parts.slice(0, -1);
  return new KeyboardEvent("keydown", {
    key,
    code: /^[A-Za-z]$/.test(key) ? `Key${key.toUpperCase()}` : key,
    ctrlKey: mods.includes("Control"),
    shiftKey: mods.includes("Shift"),
    altKey: mods.includes("Alt"),
    bubbles: true,
    cancelable: true,
  });
}

const BOUND_IDS: Exclude<ShortcutId, "search">[] = [
  "format",
  "minify",
  "clean",
  "execute",
  "copyOutput",
  "clearInput",
  "openConfig",
  "openShortcuts",
  "openDiff",
];

const HANDLER_BY_ID = {
  format: "onFormat",
  minify: "onMinify",
  clean: "onClean",
  execute: "onExecute",
  copyOutput: "onCopyOutput",
  clearInput: "onClearInput",
  openConfig: "onOpenConfig",
  openShortcuts: "onOpenShortcuts",
  openDiff: "onOpenDiff",
} as const;

describe("SHORTCUT_KEYS", () => {
  it.each(BOUND_IDS)("%s: the displayed combo fires the matching handler", (id) => {
    const handlers = Object.fromEntries(
      Object.values(HANDLER_BY_ID).map((name) => [name, vi.fn()]),
    );
    renderHook(() => useKeyboardShortcuts(handlers));

    document.body.dispatchEvent(keydownFromAria(SHORTCUT_KEYS[id].aria));

    const fired = Object.entries(handlers)
      .filter(([, fn]) => fn.mock.calls.length > 0)
      .map(([name]) => name);
    expect(fired).toEqual([HANDLER_BY_ID[id]]);
  });

  it("declares a search shortcut as Ctrl/⌘ K", () => {
    expect(SHORTCUT_KEYS.search).toEqual({ keys: ["Ctrl/⌘", "K"], aria: "Control+K" });
  });

  it("keeps display keys and aria combo consistent in length", () => {
    for (const { keys, aria } of Object.values(SHORTCUT_KEYS)) {
      expect(aria.split("+")).toHaveLength(keys.length);
    }
  });
});

describe("formatShortcut", () => {
  const t = (key: string) => (key === "shortcuts.backspaceKey" ? "Retroceso" : key);

  it("joins the keys with +", () => {
    expect(formatShortcut("format", t)).toBe("Ctrl/⌘+Shift+F");
  });

  it("translates the Backspace key label", () => {
    expect(formatShortcut("clearInput", t)).toBe("Ctrl/⌘+Shift+Retroceso");
  });
});
