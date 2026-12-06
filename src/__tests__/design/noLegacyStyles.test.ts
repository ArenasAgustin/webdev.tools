/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";

const FORBIDDEN: { name: string; pattern: RegExp }[] = [
  { name: "backdrop-blur", pattern: /backdrop-blur/ },
  { name: "glass (bg-white/N)", pattern: /\b(?:hover:|group-hover:)?bg-white\/\d+/ },
  { name: "gradients", pattern: /\b(?:bg-gradient-|from-|via-|to-)(?:to-|[a-z]+-\d)/ },
  {
    name: "legacy palette",
    pattern:
      /\b(?:[a-z-]+:)?(?:bg|text|border|ring|from|to|via|fill|stroke|divide|outline|shadow)-(?:slate|indigo|cyan|purple|orange|gray|blue|fuchsia|emerald|green|red|yellow|amber)-\d{2,3}/,
  },
  { name: "rounded-lg/xl/2xl/3xl/md", pattern: /\brounded-(?:lg|xl|2xl|3xl|md)\b/ },
  { name: "Space Grotesk", pattern: /space[- ]grotesk/i },
  { name: "Font Awesome classes (use <Icon />)", pattern: /\bfa[bsr]? fa-[a-z]|["'`]fa-[a-z]/ },
  { name: "wide-tracking uppercase labels", pattern: /\btracking-(?:wide|wider|widest|\[)/ },
];

const SOURCES = import.meta.glob<string>(
  ["/src/**/*.{ts,tsx,css}", "!/src/**/*.test.{ts,tsx}", "!/src/**/__tests__/**", "!/src/test/**"],
  { query: "?raw", import: "default", eager: true },
);

describe("Forest design guard (REQ-39)", () => {
  const files = Object.keys(SOURCES);

  it("scans the source tree", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it.each(FORBIDDEN)("no source file uses $name", ({ pattern }) => {
    const offenders = files.filter((file) => pattern.test(SOURCES[file]));

    expect(offenders).toEqual([]);
  });
});
