import type { Result } from "@/types/common";
import type { IndentStyle } from "@/types/format";
import type { SassDialect } from "@/types/sass";
import { minifyCss } from "@/services/css/transform";
import { formatWithPrettier } from "@/services/formatter/prettier";
import { serviceMessage } from "@/services/serviceMessage";
import { friendlySyntaxError } from "@/services/syntaxErrors";

/** The compiler could not be downloaded, as opposed to an error in the user's code. */
export const SASS_LOAD_ERROR = serviceMessage("services.sass.loadError");

type Compile = (input: string) => string | Promise<string>;

const noop = () => undefined;

async function loadSass(syntax: "scss" | "indented"): Promise<Compile> {
  const { compileString } = await import("sass");
  // No importer is given, so only the built-in `sass:*` modules can be loaded.
  return (input) =>
    compileString(input, { syntax, charset: false, logger: { warn: noop, debug: noop } }).css;
}

async function loadLess(): Promise<Compile> {
  const { default: createLess } = await import("less/lib/less/index.js");
  // No file managers: `@import` and `@plugin` cannot read files or reach the network.
  const less = createLess(
    {
      encodeBase64: (text) => btoa(text),
      mimeLookup: () => "",
      charsetLookup: () => "",
      getSourceMapGenerator: noop,
    },
    [],
  );
  less.PluginLoader = class {};
  return async (input) => (await less.render(input, { javascriptEnabled: false })).css;
}

const LOADERS: Record<SassDialect, () => Promise<Compile>> = {
  scss: () => loadSass("scss"),
  sass: () => loadSass("indented"),
  less: loadLess,
};

/** Sass and Less wording for a file import, which has nothing to resolve against here. */
const IMPORT_ERROR = /^Can't find stylesheet to import|^Could not find a file-manager/;

interface CompilerError {
  message?: string;
  /** Sass: the message without the code frame, and a 0-based position. */
  sassMessage?: string;
  span?: { start: { line: number; column: number } };
  /** Less: 1-based line, 0-based column. */
  line?: number;
  column?: number;
}

function toCompileError(error: unknown): string {
  const { message, sassMessage, span, line, column } = (error ?? {}) as CompilerError;
  const text = sassMessage ?? message;
  if (!text) return serviceMessage("services.sass.compileError");

  const friendly = IMPORT_ERROR.test(text) ? serviceMessage("services.sass.importUnavailable") : text;
  const position = span
    ? { line: span.start.line + 1, column: span.start.column + 1 }
    : typeof line === "number" && typeof column === "number"
      ? { line, column: column + 1 }
      : null;
  return position
    ? serviceMessage("services.syntax.atPosition", { message: friendly, ...position, frame: "" })
    : friendly;
}

/** Compile SCSS, indented Sass or Less to CSS. */
export async function compileSass(
  input: string,
  dialect: SassDialect,
): Promise<Result<string, string>> {
  if (!input.trim()) return { ok: true, value: "" };

  let compile: Compile;
  try {
    compile = await LOADERS[dialect]();
  } catch {
    return { ok: false, error: SASS_LOAD_ERROR };
  }

  try {
    return { ok: true, value: (await compile(input)).trim() };
  } catch (error) {
    return { ok: false, error: toCompileError(error) };
  }
}

/** Compile to CSS and minify the result. */
export async function minifySass(
  input: string,
  dialect: SassDialect,
): Promise<Result<string, string>> {
  const compiled = await compileSass(input, dialect);
  return compiled.ok ? minifyCss(compiled.value) : compiled;
}

/** Format the source itself. Prettier has no parser for the indented syntax. */
export async function formatSass(
  input: string,
  dialect: SassDialect,
  indentSize: IndentStyle = 2,
): Promise<Result<string, string>> {
  if (!input.trim()) return { ok: true, value: "" };
  if (dialect === "sass") {
    return { ok: false, error: serviceMessage("services.sass.formatUnsupported") };
  }

  try {
    return { ok: true, value: await formatWithPrettier(input, dialect, indentSize) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: friendlySyntaxError(error) ?? message };
  }
}
