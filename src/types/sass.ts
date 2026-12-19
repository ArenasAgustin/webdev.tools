import type { AutoCopyConfig, ConfigWithAutoCopy, PlaygroundToolsConfig } from "@/types/config";
import type { IndentStyle } from "@/types/format";

/** `sass` is the indented syntax (.sass files); `scss` the one with braces. */
export type SassDialect = "scss" | "sass" | "less";

export const SASS_DIALECTS: readonly SassDialect[] = ["scss", "sass", "less"];

export const SASS_DIALECT_LABELS: Record<SassDialect, string> = {
  scss: "SCSS",
  sass: "Sass",
  less: "Less",
};

export type SassFormatConfig = ConfigWithAutoCopy<{
  indentSize: IndentStyle;
}>;

export type SassMinifyConfig = AutoCopyConfig;

export type SassToolsConfig = PlaygroundToolsConfig<{
  format: SassFormatConfig;
  minify: SassMinifyConfig;
}>;

export const DEFAULT_SASS_FORMAT_CONFIG: SassFormatConfig = {
  indentSize: 2,
  autoCopy: false,
};

export const DEFAULT_SASS_MINIFY_CONFIG: SassMinifyConfig = {
  autoCopy: false,
};
