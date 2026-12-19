import { describe, expect, it } from "vitest";
import { getPrecachedChunks, isPrecached, type BuildChunk } from "./precache";

const chunk = (fileName: string, options: Partial<BuildChunk> = {}): BuildChunk => ({
  fileName,
  isEntry: false,
  isDynamicEntry: false,
  facadeModuleId: null,
  imports: [],
  dynamicImports: [],
  size: 1000,
  ...options,
});
const playground = (id: string, options: Partial<BuildChunk> = {}) =>
  chunk(`assets/${id}.js`, {
    isDynamicEntry: true,
    facadeModuleId: `D:/app/src/playgrounds/${id}/Playground.tsx`,
    ...options,
  });

const chunks = [
  chunk("assets/index.js", {
    isEntry: true,
    imports: ["assets/vendor.js"],
    dynamicImports: ["assets/hash.js", "assets/css.js"],
  }),
  chunk("assets/vendor.js", { imports: ["assets/shared.js"], size: 200_000 }),
  chunk("assets/shared.js"),
  playground("hash", { imports: ["assets/vendor.js", "assets/copy.js"] }),
  chunk("assets/copy.js"),
  playground("heavy", { imports: ["assets/parser.js"] }),
  chunk("assets/parser.js", { size: 100_000 }),
  playground("css", { dynamicImports: ["assets/prettier.js"] }),
  chunk("assets/prettier.js", { isDynamicEntry: true }),
];

describe("getPrecachedChunks", () => {
  it("keeps the app shell and the self-contained light playgrounds", () => {
    expect([...getPrecachedChunks(chunks)].sort()).toEqual([
      "assets/copy.js",
      "assets/hash.js",
      "assets/index.js",
      "assets/shared.js",
      "assets/vendor.js",
    ]);
  });
});

describe("isPrecached", () => {
  const precached = getPrecachedChunks(chunks);

  it.each([
    ["assets/vendor.js", true],
    ["assets/css.js", false],
    ["assets/cssWorker-abc.js", false],
    ["assets/jsExecWorker-abc.js", true],
    ["assets/index.css", true],
    ["index.html", true],
    ["registerSW.js", true],
  ])("%s: %s", (url, expected) => {
    expect(isPrecached(url, precached)).toBe(expected);
  });
});
