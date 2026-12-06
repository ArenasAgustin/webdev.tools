import { describe, expect, it } from "vitest";
// @ts-expect-error TS7016: no declaration file for the JS config
import rawTailwindConfig from "../../../tailwind.config.js";
import { OG_COLORS } from "@/utils/ogImage";
import { FOREST_COLORS, FOREST_THEME } from "@/components/editor/forestTheme";

// tailwind.config.js is plain JS without declarations.
const tailwindConfig = rawTailwindConfig as unknown as {
  theme: { borderRadius: Record<string, string>; extend: { colors: Record<string, string> } };
};
const colors = tailwindConfig.theme.extend.colors;

describe("design tokens stay in sync", () => {
  it("Forest colors in tailwind.config.js match the Monaco theme constants", () => {
    expect(FOREST_COLORS.primary).toBe(colors.primary);
    expect(FOREST_COLORS.surfaceSunken).toBe(colors["surface-sunken"]);
    expect(FOREST_COLORS.surface).toBe(colors.surface);
    expect(FOREST_COLORS.line).toBe(colors.line);
    expect(FOREST_COLORS.lineStrong).toBe(colors["line-strong"]);
    expect(FOREST_COLORS.text).toBe(colors.text);
    expect(FOREST_COLORS.textSubtle).toBe(colors["text-subtle"]);
    expect(FOREST_COLORS.code).toBe(colors.code);
    expect(FOREST_COLORS.codeLiteral).toBe(colors["code-literal"]);
    expect(FOREST_COLORS.success).toBe(colors.success);
    expect(FOREST_COLORS.danger).toBe(colors.danger);
    expect(FOREST_COLORS.focus).toBe(colors.focus);
  });

  it("the editor background is the sunken surface", () => {
    expect(FOREST_THEME.colors["editor.background"]).toBe(colors["surface-sunken"]);
  });

  it("the base radius is 4px", () => {
    expect(tailwindConfig.theme.borderRadius.sm).toBe("4px");
    expect(tailwindConfig.theme.borderRadius.DEFAULT).toBe("4px");
  });

  it("the page background and manifest colors use the Forest background", () => {
    expect(colors.background).toBe("#12261e");
  });

  it("the OG image palette matches the Forest tokens", () => {
    expect(OG_COLORS.background).toBe(colors.background);
    expect(OG_COLORS.surface).toBe(colors.surface);
    expect(OG_COLORS.line).toBe(colors.line);
    expect(OG_COLORS.textPrimary).toBe(colors.text);
    expect(OG_COLORS.textSecondary).toBe(colors["text-muted"]);
    expect(OG_COLORS.textMuted).toBe(colors["text-subtle"]);
    expect(OG_COLORS.primary).toBe(colors.primary);
    expect(OG_COLORS.onPrimary).toBe(colors["on-primary"]);
  });
});
