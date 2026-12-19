import { describe, expect, it } from "vitest";
import { formatWithPrettier, loadPrettierPlugins, type PrettierParser } from "./prettier";

/** Which of the parsers the app relies on the loaded plugins provide. */
const loadedParsers = async (parser: PrettierParser, input?: string) => {
  const plugins = await loadPrettierPlugins(parser, input);
  const names = plugins.flatMap((plugin) => Object.keys(plugin.parsers ?? {}));
  return ["babel", "css", "html"].filter((name) => names.includes(name));
};

describe("loadPrettierPlugins", () => {
  it("loads only the PostCSS plugin for CSS", async () => {
    expect(await loadedParsers("css")).toEqual(["css"]);
    expect(await loadedParsers("scss")).toEqual(["css"]);
    expect(await loadedParsers("less")).toEqual(["css"]);
  });

  it("loads only the JavaScript plugins for JSON", async () => {
    expect(await loadedParsers("json-stringify", '{"a":"`"}')).toEqual(["babel"]);
  });

  it("loads the embedded language plugins for JS only with template literals", async () => {
    expect(await loadedParsers("babel", "const a=1")).toEqual(["babel"]);
    expect(await loadedParsers("babel", "const a=css`a{}`")).toEqual(["babel", "css", "html"]);
  });

  it("loads every plugin for HTML", async () => {
    expect(await loadedParsers("html")).toEqual(["babel", "css", "html"]);
  });
});

describe("formatWithPrettier", () => {
  it.each<[PrettierParser, string, string]>([
    ["css", "a{color:red}", "a {\n  color: red;\n}"],
    ["scss", "$a:1px;.b{&:hover{top:$a}}", "$a: 1px;\n.b {\n  &:hover {\n    top: $a;\n  }\n}"],
    ["less", "@a:1px;.b{top:@a}", "@a: 1px;\n.b {\n  top: @a;\n}"],
    ["json-stringify", '{"a":1}', '{\n  "a": 1\n}'],
    ["babel", "const a=1", "const a = 1;"],
    ["babel", "const a=css`a{color:red}`", "const a = css`\n  a {\n    color: red;\n  }\n`;"],
    ["babel", "const a=html`<p>x</p  >`", "const a = html`<p>x</p>`;"],
  ])("formats %s: %s", async (parser, input, expected) => {
    expect(await formatWithPrettier(input, parser)).toBe(expected);
  });

  it("formats CSS and JS embedded in HTML", async () => {
    const output = await formatWithPrettier(
      "<style>a{color:red}</style><script>let a=1</script>",
      "html",
    );
    expect(output).toContain("color: red;");
    expect(output).toContain("let a = 1;");
  });
});
