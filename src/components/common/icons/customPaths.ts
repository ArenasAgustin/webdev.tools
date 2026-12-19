// Icons drawn for webdev.tools in the same style as the lucide set:
// 24x24 grid, currentColor stroke, round caps and joins, no fill.
import type { IconNode } from "./types";

/** Shield outline shared by the HTML and CSS marks. */
const SHIELD = ["path", { d: "M4 3h16l-1.5 16.5L12 21.5l-6.5-2Z" }] as const;

export const CUSTOM_PATHS = {
  /** GitHub mark as an outline. */
  github: [
    [
      "path",
      {
        d: "M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4",
      },
    ],
    ["path", { d: "M9 18c-4.51 2-5-2-7-2" }],
  ],
  /** Rounded square with the letters JS. */
  "lang-js": [
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2" }],
    ["path", { d: "M10.5 11v4.5a2 2 0 0 1-3.5 1.3" }],
    [
      "path",
      {
        d: "M17.5 11.6a1.9 1.9 0 0 0-1.8-1.1c-1 0-1.9.7-1.9 1.6 0 2.1 3.9 1.3 3.9 3.5 0 1-.9 1.8-2 1.8a2.1 2.1 0 0 1-2-1.2",
      },
    ],
  ],
  /** Oval with upright php letters, sized to stay legible at 16px. */
  "lang-php": [
    ["ellipse", { cx: "12", cy: "12", rx: "11", ry: "7.5" }],
    ["path", { d: "M5 10v6.5M5 10h2.25a2 2 0 0 1 0 4H5" }],
    ["path", { d: "M10.25 7.5V14m0-3a1.75 1.75 0 0 1 3.5 0V14" }],
    ["path", { d: "M15.75 10v6.5m0-6.5H18a2 2 0 0 1 0 4h-2.25" }],
  ],
  /** Shield with an "5"-like inner stroke, after the HTML5 mark. */
  "lang-html": [SHIELD, ["path", { d: "M15.5 7.5h-7l.4 4h6.3l-.5 4.5-2.7 1-2.7-1-.2-1.8" }]],
  /** Shield with a "3"-like inner stroke, after the CSS3 mark. */
  "lang-css": [
    SHIELD,
    ["path", { d: "M8.5 7.5h7l-.4 4H9.2M15.1 11.5l-.4 4.5-2.7 1-2.7-1-.2-1.8" }],
  ],
  /** Shield with an S, after the CSS mark: Sass and Less compile to CSS. */
  "lang-sass": [
    SHIELD,
    ["path", { d: "M15 9a3 2.2 0 0 0-3-1.8c-1.7 0-3 .9-3 2.2 0 3 6.2 1.9 6.2 4.9 0 1.4-1.4 2.4-3.2 2.4a3.2 2.4 0 0 1-3.2-2" }],
  ],
} as const satisfies Record<string, IconNode>;
