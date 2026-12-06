import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  __resetForestThemeForTests,
  ensureForestTheme,
  FOREST_THEME,
  FOREST_THEME_NAME,
} from "./forestTheme";
import type { MonacoApi } from "./monaco";

function makeMonaco() {
  const defineTheme = vi.fn();
  const remeasureFonts = vi.fn();
  const monaco = { editor: { defineTheme, remeasureFonts } } as unknown as MonacoApi;
  return { monaco, defineTheme, remeasureFonts };
}

describe("forestTheme", () => {
  beforeEach(() => {
    __resetForestThemeForTests();
  });

  it("defines the theme once across repeated calls", () => {
    const { monaco, defineTheme } = makeMonaco();

    ensureForestTheme(monaco);
    ensureForestTheme(monaco);

    expect(defineTheme).toHaveBeenCalledTimes(1);
    expect(defineTheme).toHaveBeenCalledWith("webdev-forest", FOREST_THEME);
    expect(FOREST_THEME_NAME).toBe("webdev-forest");
  });

  it("defines it again after a reset", () => {
    const { monaco, defineTheme } = makeMonaco();

    ensureForestTheme(monaco);
    __resetForestThemeForTests();
    ensureForestTheme(monaco);

    expect(defineTheme).toHaveBeenCalledTimes(2);
  });

  it("re-measures fonts once the web fonts are ready", async () => {
    const { monaco, remeasureFonts } = makeMonaco();
    Object.defineProperty(document, "fonts", {
      configurable: true,
      value: { ready: Promise.resolve() },
    });

    try {
      ensureForestTheme(monaco);
      await Promise.resolve();
      await Promise.resolve();

      expect(remeasureFonts).toHaveBeenCalledTimes(1);
    } finally {
      Reflect.deleteProperty(document, "fonts");
    }
  });

  it("uses the sunken surface and a dark base for the editor", () => {
    expect(FOREST_THEME.base).toBe("vs-dark");
    expect(FOREST_THEME.colors["editor.background"]).toBe("#0d1d17");
  });
});
