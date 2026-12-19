import { getLocalizedString, type PlaygroundConfig } from "@/types/playground";
import { SASS_DIALECT_LABELS, type SassDialect } from "@/types/sass";

const fileSettings = (dialect: SassDialect) => ({
  inputFileName: `styles.${dialect}`,
  /** Compile and Minify produce CSS; Format keeps the source language. */
  outputFileName: "output.css",
  formattedFileName: `output.${dialect}`,
  mimeType: "text/css",
  language: SASS_DIALECT_LABELS[dialect],
  acceptExtensions: `.${dialect}`,
});

export const sassFileSettings = {
  scss: fileSettings("scss"),
  sass: fileSettings("sass"),
  less: fileSettings("less"),
} satisfies Record<SassDialect, ReturnType<typeof fileSettings>>;

/** The comment of each example, per UI language. */
const COMMENT = {
  es: "// Compilá para ver el CSS resultante",
  en: "// Compile to see the resulting CSS",
};

const EXAMPLES: Record<SassDialect, string> = {
  scss: `@use "sass:color";

$primary: #2563eb;
$sizes: (sm: 0.5rem, md: 1rem, lg: 2rem);

@mixin card($radius: 12px) {
  padding: 1.25rem;
  border-radius: $radius;
}

.card {
  @include card;
  background: $primary;

  &:hover {
    background: color.adjust($primary, $lightness: -10%);
  }

  .title {
    font-weight: bold;
  }
}

@each $name, $size in $sizes {
  .gap-#{$name} {
    gap: $size;
  }
}
`,
  sass: `@use "sass:color"

$primary: #2563eb
$sizes: (sm: 0.5rem, md: 1rem, lg: 2rem)

@mixin card($radius: 12px)
  padding: 1.25rem
  border-radius: $radius

.card
  @include card
  background: $primary

  &:hover
    background: color.adjust($primary, $lightness: -10%)

  .title
    font-weight: bold

@each $name, $size in $sizes
  .gap-#{$name}
    gap: $size
`,
  less: `@primary: #2563eb;
@sizes: {
  sm: 0.5rem;
  md: 1rem;
  lg: 2rem;
};

.card-base(@radius: 12px) {
  padding: 1.25rem;
  border-radius: @radius;
}

.card {
  .card-base();
  background: @primary;

  &:hover {
    background: darken(@primary, 10%);
  }

  .title {
    font-weight: bold;
  }
}

each(@sizes, {
  .gap-@{key} {
    gap: @value;
  }
});
`,
};

export const getSassExample = (dialect: SassDialect): string =>
  `${getLocalizedString(COMMENT)}\n${EXAMPLES[dialect]}`;

export const sassPlaygroundConfig: PlaygroundConfig = {
  id: "sass",
  name: "Sass / Less tools",
  icon: "lang-sass",
  description: {
    es: "Compilar SCSS, Sass y Less a CSS, formatear y minificar",
    en: "Compile SCSS, Sass and Less to CSS, format and minify",
  },
  language: "scss",
  keywords: [
    "SCSS to CSS",
    "Sass compiler online",
    "Less to CSS",
    "SCSS formatter",
    "Sass playground",
  ],
  // A getter, so every read follows the UI language.
  get example() {
    return getSassExample("scss");
  },
};
