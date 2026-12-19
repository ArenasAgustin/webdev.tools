import { describe, expect, it } from "vitest";
import { minifyCss } from "./transform";

const minify = async (input: string) => {
  const result = await minifyCss(input);
  return result.ok ? result.value : `ERROR ${result.error}`;
};

describe("minifyCss value optimizations", () => {
  it.each([
    ["shortens hex colors", "a{color:#ffffff;fill:#AABBCCDD}", "a{color:#fff;fill:#ABCD}"],
    ["keeps hex colors that cannot be shortened", "a{color:#fffffe}", "a{color:#fffffe}"],
    ["shortens decimals", "a{opacity:0.50;margin:-0.5em 1.0px}", "a{opacity:.5;margin:-.5em 1px}"],
    ["keeps exponents", "a{width:1.50e3px}", "a{width:1.50e3px}"],
    ["drops units of zero lengths", "a{top:0px;left:0.0em}", "a{top:0;left:0}"],
    ["collapses repeated box values", "a{margin:0px 0px 0px 0px}", "a{margin:0}"],
    ["collapses symmetric box values", "a{padding:1px 2px 1px 2px}", "a{padding:1px 2px}"],
    ["collapses three box values", "a{padding:1px 2px 3px 2px}", "a{padding:1px 2px 3px}"],
    ["collapses before !important", "a{margin:1px 1px!important}", "a{margin:1px!important}"],
    ["removes exact duplicates", "a{color:red;top:1px;color:red}", "a{top:1px;color:red}"],
    ["removes empty rules", "a{}b{color:red}", "b{color:red}"],
    ["removes rules left empty", "@media print{a{}}b{c{}color:red}", "b{color:red}"],
    ["optimizes nested rules", "a{&:hover{color:#ffffff}}", "a{&:hover{color:#fff}}"],
  ])("%s", async (_, input, expected) => {
    expect(await minify(input)).toBe(expected);
  });

  it.each([
    ["units inside functions", "a{width:calc(0px + 1em);height:max(0px,1em)}"],
    ["units of zero times, angles and percentages", "a{transition:all 0s;rotate:0deg;top:0%}"],
    ["flex, where a unitless zero means flex-grow", "a{flex:0px}"],
    ["line-height, where number and length differ", "a{line-height:0px}"],
    ["decimals of integer properties", "a{z-index:1.0}"],
    ["custom properties", "a{--x:0.50 #ffffff 0px;--y:{a:#ffffff}}"],
    ["fallback declarations", "a{color:red;color:oklch(50% 0 0)}"],
    ["ID selectors", "#ffffff{color:red}"],
    ["strings and urls", 'a{content:"0.50 #ffffff";background:url(a0.50.png#ffffff)}'],
    ["empty layers and keyframes", "@layer a{}@keyframes b{}"],
    ["legacy IE filters", "a{filter:progid:X.gradient(startColorstr=#ffaabbcc)}"],
  ])("keeps %s", async (_, input) => {
    expect(await minify(input)).toBe(input);
  });

  it("only strips comments when removeSpaces is off", async () => {
    const result = await minifyCss("a { color: #ffffff; }", { removeSpaces: false });
    expect(result).toEqual({ ok: true, value: "a { color: #ffffff; }" });
  });
});
