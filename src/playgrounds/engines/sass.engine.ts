import type { BaseActionsParams, MonacoLanguage } from "./types";
import { useSassParser } from "@/hooks/useSassParser";
import { useSassPlaygroundActions } from "@/hooks/useSassPlaygroundActions";
import { formatSassAsync, minifySassAsync } from "@/services/sass/worker";
import {
  loadLastSass,
  loadSassToolsConfig,
  saveLastSass,
} from "@/services/storage";
import {
  DEFAULT_SASS_FORMAT_CONFIG,
  DEFAULT_SASS_MINIFY_CONFIG,
  type SassDialect,
  type SassFormatConfig,
  type SassMinifyConfig,
} from "@/types/sass";
import { getSassExample, sassFileSettings, sassPlaygroundConfig } from "../sass/sass.config";

// Monaco has no indented Sass: its SCSS service would flag every line as an error.
const EDITOR_LANGUAGES: Record<SassDialect, MonacoLanguage> = {
  scss: "scss",
  sass: "plaintext",
  less: "less",
};

function createSassEngine(dialect: SassDialect) {
  return {
    id: "sass",
    config: {
      ...sassPlaygroundConfig,
      get example() {
        return getSassExample(dialect);
      },
    },
    editorLanguage: EDITOR_LANGUAGES[dialect],
    features: ["execute", "minify"] as const,
    executeLabelKey: "actions.compile",
    defaultFormatConfig: DEFAULT_SASS_FORMAT_CONFIG,
    defaultMinifyConfig: DEFAULT_SASS_MINIFY_CONFIG,
    loadToolsConfig: loadSassToolsConfig,
    loadLastInput: () => loadLastSass(dialect),
    saveLastInput: (value: string) => {
      saveLastSass(dialect, value);
    },
    hasConfigModal: true,
    preload: () => {
      void import("@/services/sass/workerClient").then((m) => m.sassWorkerAdapter.preload());
    },
    useParser: function useDialectParser(input: string) {
      return useSassParser(input, dialect);
    },
    useActions: useSassPlaygroundActions,
    mapActionsParams: (params: BaseActionsParams) => ({
      ...params,
      dialect,
      formatConfig: params.formatConfig as SassFormatConfig,
      minifyConfig: params.minifyConfig as SassMinifyConfig,
    }),
    fileConfig: {
      ...sassFileSettings[dialect],
      get exampleContent() {
        return getSassExample(dialect);
      },
      formatRunner: (input: string, config: SassFormatConfig) =>
        formatSassAsync(input, dialect, config.indentSize),
      minifyRunner: (input: string) => minifySassAsync(input, dialect),
    },
  };
}

/** One engine per dialect: they differ in language, example, saved input and file names. */
export const sassEngines = {
  scss: createSassEngine("scss"),
  sass: createSassEngine("sass"),
  less: createSassEngine("less"),
} satisfies Record<SassDialect, ReturnType<typeof createSassEngine>>;

// Type export for use
export type SassEngine = ReturnType<typeof createSassEngine>;
