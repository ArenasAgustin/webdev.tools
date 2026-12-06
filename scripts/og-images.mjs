#!/usr/bin/env node

/**
 * Renders the Open Graph images (1200x630 PNG) into dist/og/<slug>.png after `vite build`:
 * one for the home page and one per playground. Pure Node (satori + resvg), no browser.
 *
 * Usage: node scripts/og-images.mjs
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { DIST, ROOT, loadSiteData } from "./lib/site-data.mjs";

const FONT_FILES = [
  { name: "Newsreader", pkg: "newsreader", file: "newsreader-latin-400-normal.woff", weight: 400 },
  { name: "Schibsted Grotesk", pkg: "schibsted-grotesk", file: "schibsted-grotesk-latin-400-normal.woff", weight: 400 },
  { name: "Schibsted Grotesk", pkg: "schibsted-grotesk", file: "schibsted-grotesk-latin-700-normal.woff", weight: 700 },
  { name: "Red Hat Mono", pkg: "red-hat-mono", file: "red-hat-mono-latin-400-normal.woff", weight: 400 },
];

async function loadFonts() {
  return Promise.all(
    FONT_FILES.map(async ({ name, pkg, file, weight }) => ({
      name,
      weight,
      style: "normal",
      data: await readFile(path.join(ROOT, "node_modules/@fontsource", pkg, "files", file)),
    })),
  );
}

const { seo, t, playgrounds } = await loadSiteData();
const fonts = await loadFonts();
const outDir = path.join(DIST, "og");
await mkdir(outDir, { recursive: true });

for (const card of seo.getOgCards(playgrounds, t)) {
  const svg = await satori(seo.buildOgImageTree(card), { ...seo.OG_IMAGE_SIZE, fonts });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: seo.OG_IMAGE_SIZE.width } })
    .render()
    .asPng();
  await writeFile(path.join(outDir, `${card.slug}.png`), png);
}

console.log(`og-images: wrote ${playgrounds.length + 1} images to dist/og`);
