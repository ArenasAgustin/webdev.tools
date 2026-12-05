import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useToolSearchShortcut } from "./useToolSearchShortcut";

function press(init: KeyboardEventInit, target: EventTarget = window) {
  const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

describe("useToolSearchShortcut", () => {
  it("fires on Ctrl+K and prevents the browser default", () => {
    const onTrigger = vi.fn();
    renderHook(() => useToolSearchShortcut(onTrigger));
    const event = press({ key: "k", code: "KeyK", ctrlKey: true });
    expect(onTrigger).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it("fires on Cmd+K", () => {
    const onTrigger = vi.fn();
    renderHook(() => useToolSearchShortcut(onTrigger));
    press({ key: "K", code: "KeyK", metaKey: true });
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });

  it("ignores Ctrl+Shift+K, Alt+Ctrl+K and a bare K", () => {
    const onTrigger = vi.fn();
    renderHook(() => useToolSearchShortcut(onTrigger));
    press({ key: "K", code: "KeyK", ctrlKey: true, shiftKey: true });
    press({ key: "k", code: "KeyK", ctrlKey: true, altKey: true });
    press({ key: "k", code: "KeyK" });
    expect(onTrigger).not.toHaveBeenCalled();
  });

  it("fires from inside an input and from a Monaco node that stops propagation", () => {
    const onTrigger = vi.fn();
    renderHook(() => useToolSearchShortcut(onTrigger));

    const input = document.createElement("input");
    document.body.appendChild(input);
    press({ key: "k", code: "KeyK", ctrlKey: true }, input);

    const monaco = document.createElement("div");
    monaco.className = "monaco-editor";
    monaco.addEventListener("keydown", (e) => e.stopPropagation());
    document.body.appendChild(monaco);
    press({ key: "k", code: "KeyK", ctrlKey: true }, monaco);

    expect(onTrigger).toHaveBeenCalledTimes(2);
    input.remove();
    monaco.remove();
  });

  it("uses the latest callback and stops listening after unmount", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender, unmount } = renderHook(({ cb }) => useToolSearchShortcut(cb), {
      initialProps: { cb: first },
    });
    rerender({ cb: second });
    press({ key: "k", code: "KeyK", ctrlKey: true });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);

    unmount();
    press({ key: "k", code: "KeyK", ctrlKey: true });
    expect(second).toHaveBeenCalledTimes(1);
  });
});
