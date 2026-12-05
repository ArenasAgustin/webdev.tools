import type { MonacoApi, MonacoThemeData } from "./monaco";

// Monaco needs literal hex values. They mirror the Forest tokens in tailwind.config.js;
// src/__tests__/theme/tokens.sync.test.ts fails if they drift.
export const FOREST_COLORS = {
  primary: "#d7f36b",
  surfaceSunken: "#0d1d17",
  surface: "#1a3329",
  line: "#2c4a3d",
  lineStrong: "#4a6b5c",
  text: "#e9f0e4",
  textSubtle: "#8fa898",
  code: "#d3ddd5",
  codeLiteral: "#f3b36b",
  success: "#9ee6d0",
  danger: "#ff8f80",
  focus: "#7fd4ff",
} as const;

export const FOREST_THEME_NAME = "webdev-forest";

export const EDITOR_FONT_FAMILY = "'Red Hat Mono', ui-monospace, monospace";

const hex = (color: string) => color.slice(1);

export const FOREST_THEME: MonacoThemeData = {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "", foreground: hex(FOREST_COLORS.code) },
    { token: "string.key.json", foreground: hex(FOREST_COLORS.primary) },
    { token: "type", foreground: hex(FOREST_COLORS.primary) },
    { token: "tag", foreground: hex(FOREST_COLORS.primary) },
    { token: "attribute.name", foreground: hex(FOREST_COLORS.primary) },
    { token: "number", foreground: hex(FOREST_COLORS.codeLiteral) },
    { token: "keyword.json", foreground: hex(FOREST_COLORS.codeLiteral) },
    { token: "keyword", foreground: hex(FOREST_COLORS.codeLiteral) },
    { token: "string", foreground: hex(FOREST_COLORS.code) },
    { token: "comment", foreground: hex(FOREST_COLORS.textSubtle), fontStyle: "italic" },
    { token: "invalid", foreground: hex(FOREST_COLORS.danger) },
  ],
  colors: {
    "editor.background": FOREST_COLORS.surfaceSunken,
    "editor.foreground": FOREST_COLORS.code,
    "editorLineNumber.foreground": FOREST_COLORS.textSubtle,
    "editorLineNumber.activeForeground": FOREST_COLORS.text,
    "editor.selectionBackground": FOREST_COLORS.lineStrong,
    "editor.inactiveSelectionBackground": FOREST_COLORS.line,
    "editorCursor.foreground": FOREST_COLORS.primary,
    "editorError.foreground": FOREST_COLORS.danger,
    "editorWidget.background": FOREST_COLORS.surface,
    "editorWidget.border": FOREST_COLORS.lineStrong,
    "diffEditor.insertedTextBackground": `${FOREST_COLORS.success}33`,
    "diffEditor.removedTextBackground": `${FOREST_COLORS.danger}33`,
    focusBorder: FOREST_COLORS.focus,
  },
};

let defined = false;

/** Defines the Forest theme once per page and re-measures fonts after the web fonts swap in. */
export function ensureForestTheme(monaco: MonacoApi): void {
  if (defined) return;
  defined = true;
  monaco.editor.defineTheme(FOREST_THEME_NAME, FOREST_THEME);
  // jsdom and old browsers have no FontFaceSet.
  const fonts = (document as { fonts?: { ready: Promise<unknown> } }).fonts;
  void fonts?.ready.then(() => monaco.editor.remeasureFonts?.());
}

export function __resetForestThemeForTests(): void {
  defined = false;
}
