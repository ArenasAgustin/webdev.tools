import type { Plugin } from "prettier";
import { format as prettierFormat } from "prettier/standalone";
import type { IndentStyle } from "@/types/format";

export type PrettierParser = "babel" | "json-stringify" | "html" | "css" | "scss" | "less";

const loadScriptPlugins = (): Promise<Plugin>[] => [
  import("prettier/plugins/babel").then((module) => module.default),
  import("prettier/plugins/estree").then((module) => module.default as Plugin),
];

const loadStylePlugin = (): Promise<Plugin> =>
  import("prettier/plugins/postcss").then((module) => module.default);

const loadMarkupPlugin = (): Promise<Plugin> =>
  import("prettier/plugins/html").then((module) => module.default);

/**
 * Load only the plugins `parser` needs, so a playground does not download the
 * formatters of the others. HTML embeds CSS and JS; JS can embed CSS and HTML, but
 * only in template literals, so those plugins wait until `input` has a backtick.
 */
export const loadPrettierPlugins = (parser: PrettierParser, input = ""): Promise<Plugin[]> => {
  if (parser === "css" || parser === "scss" || parser === "less") {
    return Promise.all([loadStylePlugin()]);
  }
  if (parser === "html" || (parser === "babel" && input.includes("`"))) {
    return Promise.all([...loadScriptPlugins(), loadMarkupPlugin(), loadStylePlugin()]);
  }
  return Promise.all(loadScriptPlugins());
};

interface ResolveIndentResult {
  tabWidth: number;
  useTabs: boolean;
}

const resolveIndent = (indent: IndentStyle): ResolveIndentResult => {
  const useTabs = indent === "\t";
  return {
    useTabs,
    tabWidth: useTabs ? 2 : indent,
  };
};

export const formatWithPrettier = async (
  input: string,
  parser: PrettierParser,
  indent: IndentStyle = 2,
): Promise<string> => {
  const { tabWidth, useTabs } = resolveIndent(indent);

  const formatted = await prettierFormat(input, {
    parser,
    plugins: await loadPrettierPlugins(parser, input),
    embeddedLanguageFormatting: "auto",
    tabWidth,
    useTabs,
  });

  return formatted.trimEnd();
};
