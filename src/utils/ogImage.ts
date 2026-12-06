import { SITE_URL } from "@/utils/constants/site";
import { BASE_TITLE, type PlaygroundMetaSource, type TranslateFn } from "@/utils/routeMeta";

/**
 * Open Graph image template rendered at build time by scripts/og-images.mjs (satori + resvg).
 * Pure data: returns a satori-compatible element tree, so it is testable without a renderer.
 * Colors and fonts follow DESIGN.md (Forest: background #12261e, lime primary, Newsreader titles).
 */

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export type OgStyle = Record<string, string | number>;

export interface OgNode {
  type: "div";
  props: {
    style?: OgStyle;
    children?: (OgNode | string)[] | OgNode | string;
  };
}

export interface OgCard {
  /** Output file name: `og/<slug>.png`. */
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  /** Tool names listed on the home card; empty for playground cards. */
  chips: string[];
  footer: string;
}

export const OG_COLORS = {
  background: "#12261e",
  surface: "#1a3329",
  line: "#2c4a3d",
  textPrimary: "#e9f0e4",
  textSecondary: "#b9c9bd",
  textMuted: "#8fa898",
  primary: "#d7f36b",
  onPrimary: "#12261e",
};

export const OG_FONTS = {
  serif: "Newsreader",
  sans: "Schibsted Grotesk",
  mono: "Red Hat Mono",
} as const;

const COLORS = OG_COLORS;

const SITE_HOST = new URL(SITE_URL).host;

/** Home card first, then one card per playground in registry order. */
export function getOgCards(playgrounds: PlaygroundMetaSource[], t: TranslateFn): OgCard[] {
  const home: OgCard = {
    slug: "home",
    eyebrow: t("home.tagline"),
    // The brand row already shows the site name and the chips list the tools,
    // so the home card leads with the headline and skips the description.
    title: t("home.headline"),
    description: "",
    chips: playgrounds.map((playground) => playground.name),
    footer: SITE_HOST,
  };

  return [
    home,
    ...playgrounds.map((playground) => ({
      slug: playground.id,
      eyebrow: t("page.playground"),
      title: playground.name,
      description: playground.description,
      chips: [],
      footer: `${SITE_HOST}/playground/${playground.id}`,
    })),
  ];
}

const div = (style: OgStyle, children?: OgNode["props"]["children"]): OgNode => ({
  type: "div",
  props: children === undefined ? { style } : { style, children },
});

function brandRow(): OgNode {
  return div({ display: "flex", alignItems: "center", gap: 16 }, [
    div({
      width: 20,
      height: 20,
      borderRadius: 9999,
      backgroundColor: COLORS.primary,
    }),
    div({ fontSize: 32, fontWeight: 700, color: COLORS.textPrimary }, BASE_TITLE),
  ]);
}

function chipList(chips: string[]): OgNode {
  return div(
    { display: "flex", flexWrap: "wrap", gap: 10 },
    chips.map((chip) =>
      div(
        {
          fontSize: 19,
          color: COLORS.textSecondary,
          padding: "6px 14px",
          borderRadius: 4,
          fontFamily: OG_FONTS.mono,
          border: `1px solid ${COLORS.line}`,
          backgroundColor: COLORS.surface,
        },
        chip,
      ),
    ),
  );
}

export function buildOgImageTree(card: OgCard): OgNode {
  const isHome = card.chips.length > 0;

  const body = div({ display: "flex", flexDirection: "column", gap: isHome ? 14 : 20 }, [
    div(
      {
        fontSize: 22,
        fontFamily: OG_FONTS.mono,
        color: COLORS.primary,
      },
      card.eyebrow,
    ),
    div(
      {
        fontSize: isHome ? 64 : 96,
        fontFamily: OG_FONTS.serif,
        fontWeight: 400,
        lineHeight: 1.05,
        color: COLORS.textPrimary,
      },
      card.title,
    ),
    ...(card.description
      ? [
          div(
            { fontSize: 38, lineHeight: 1.35, color: COLORS.textSecondary, maxWidth: 980 },
            card.description,
          ),
        ]
      : []),
  ]);

  const footer = div({ display: "flex", flexDirection: "column", gap: 24 }, [
    ...(isHome ? [chipList(card.chips)] : []),
    div({ display: "flex", alignItems: "center", gap: 20 }, [
      div({
        width: 120,
        height: 6,
        backgroundColor: COLORS.primary,
      }),
      div({ fontSize: 24, fontFamily: OG_FONTS.mono, color: COLORS.textMuted }, card.footer),
    ]),
  ]);

  return div(
    {
      width: OG_IMAGE_SIZE.width,
      height: OG_IMAGE_SIZE.height,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      boxSizing: "border-box",
      padding: "64px 72px",
      backgroundColor: COLORS.background,
      fontFamily: OG_FONTS.sans,
      color: COLORS.textPrimary,
    },
    [brandRow(), body, footer],
  );
}
