import { describe, expect, it } from "vitest";
import { compileSass, formatSass, minifySass } from "./transform";
import { getSassExample } from "@/playgrounds/sass/sass.config";
import { localizeServiceMessage } from "@/services/localizeServiceMessage";
import { SASS_DIALECTS, type SassDialect } from "@/types/sass";

const compile = async (input: string, dialect: SassDialect) => {
  const result = await compileSass(input, dialect);
  return result.ok ? result.value : `ERROR ${localizeServiceMessage(result.error)}`;
};

const IMPORT_ERROR =
  "No se pueden importar archivos: solo los módulos incluidos en Sass (sass:math, sass:color…)";

describe("compileSass", () => {
  it.each<[SassDialect, string]>([
    ["scss", "$a: 1px;\n.b { &:hover { top: $a * 2; } }"],
    ["sass", "$a: 1px\n.b\n  &:hover\n    top: $a * 2"],
    ["less", "@a: 1px;\n.b { &:hover { top: @a * 2; } }"],
  ])("compiles %s", async (dialect, input) => {
    expect(await compile(input, dialect)).toBe(".b:hover {\n  top: 2px;\n}");
  });

  it.each(SASS_DIALECTS)("compiles the %s example", async (dialect) => {
    const css = await compile(getSassExample(dialect), dialect);
    expect(css).toContain(".card:hover {");
    expect(css).toContain(".gap-lg {\n  gap: 2rem;");
    expect(css).not.toContain("ERROR");
  });

  it("loads the modules built into Sass", async () => {
    expect(await compile('@use "sass:math";\na { top: math.div(4px, 2); }', "scss")).toBe(
      "a {\n  top: 2px;\n}",
    );
  });

  it("keeps non-ASCII text without adding a @charset", async () => {
    expect(await compile('a { content: "ñ"; }', "scss")).toBe('a {\n  content: "ñ";\n}');
  });

  it.each<[SassDialect, string, string]>([
    ["scss", "a {\n  top: $x;\n}", "Undefined variable. (línea 2, columna 8)"],
    ["sass", "a\n  top: $x", "Undefined variable. (línea 2, columna 8)"],
    ["less", "a {\n  top: @x;\n}", "variable @x is undefined (línea 2, columna 8)"],
  ])("reports the position of an error in %s", async (dialect, input, message) => {
    expect(await compile(input, dialect)).toBe(`ERROR ${message}`);
  });

  it.each<[SassDialect, string]>([
    ["scss", '@use "other";'],
    ["sass", '@use "other"'],
    ["less", '@import "other.less";'],
    ["less", '@import (less) "https://example.com/a.css";'],
    ["less", '@plugin "other";'],
  ])("explains that files cannot be imported in %s: %s", async (dialect, input) => {
    expect(await compile(input, dialect)).toBe(`ERROR ${IMPORT_ERROR} (línea 1, columna 1)`);
  });

  it("does not run JavaScript embedded in Less", async () => {
    expect(await compile("a { top: `1 + 1`; }", "less")).toContain("Inline JavaScript is not enabled");
  });

  it("returns an empty result for an empty input", async () => {
    expect(await compileSass("  ", "scss")).toEqual({ ok: true, value: "" });
  });
});

describe("minifySass", () => {
  it("compiles and minifies", async () => {
    expect(await minifySass("$c: #ffffff;\na { b { color: $c; } }", "scss")).toEqual({
      ok: true,
      value: "a b{color:#fff}",
    });
  });

  it("returns the compile error", async () => {
    expect((await minifySass("a { top: $x; }", "scss")).ok).toBe(false);
  });
});

describe("formatSass", () => {
  it("formats the source without compiling it", async () => {
    expect(await formatSass("$a:1px;\na{top:$a}", "scss", 4)).toEqual({
      ok: true,
      value: "$a: 1px;\na {\n    top: $a;\n}",
    });
    expect(await formatSass("@a:1px;a{top:@a}", "less")).toEqual({
      ok: true,
      value: "@a: 1px;\na {\n  top: @a;\n}",
    });
  });

  it("explains that the indented syntax cannot be formatted", async () => {
    const result = await formatSass("a\n  top: 1px", "sass");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(localizeServiceMessage(result.error)).toContain("sintaxis indentada");
  });

  it("reports syntax errors", async () => {
    const result = await formatSass("a { top: 1px", "scss");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(localizeServiceMessage(result.error)).toContain("línea 1, columna 1");
  });
});
