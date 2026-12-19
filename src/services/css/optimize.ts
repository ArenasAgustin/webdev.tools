// Lossless value optimizations for already compacted CSS. Literals, escapes and kept
// comments must be masked between U+E000 and U+E001 (see minifyCssString).

const DECLARATION = /^([*_]?-?[a-z][a-z-]*):([\s\S]+)$/i;
const CUSTOM_PROPERTY = /^--[^:{]*:/;

const HEX_COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6})(?![\w-])/gi;
const DECIMAL = /(?<![\w.#\uE001-])([+-]?)(\d*)\.(\d+)(?![\d.]|e[+-]?\d)/gi;
const ZERO_LENGTH =
  /(?<![\w.#\uE001-])[+-]?0(?:px|r?em|ex|r?ch|r?lh|cm|mm|q|in|pt|pc|[sld]?v(?:w|h|i|b|min|max))(?![\w%-])/gi;

/** `1.0` is not an integer: shortening it would turn an ignored declaration into a valid one. */
const INTEGER_PROPERTY =
  /^(?:z-index|order|orphans|widows|columns|column-count|counter-.*|grid.*|.*line-clamp)$/i;
/** Here a unitless zero is a number, which is parsed or animated differently from a length. */
const NUMBER_OR_LENGTH_PROPERTY =
  /^(?:(?:-webkit-|-ms-)?flex|line-height|.*tab-size|stroke.*|.*border-image.*|mask-border.*|initial-value)$/i;
const BOX_PROPERTY =
  /^(?:margin|padding|inset|scroll-margin|scroll-padding|border-(?:width|style|color))$/i;
/** Other at-rules mean something even when empty (`@layer a{}` sets the layer order). */
const REMOVABLE_WHEN_EMPTY = /^(?!@)|^@(?:media|supports)\b/i;

function shortenHex(color: string): string {
  const pairs = color.slice(1).match(/../g) ?? [];
  const repeats = pairs.every(([first, second]) => first.toLowerCase() === second.toLowerCase());
  return repeats ? `#${pairs.map(([first]) => first).join("")}` : color;
}

function shortenDecimals(property: string, value: string): string {
  return value.replace(DECIMAL, (match, sign: string, integer: string, fraction: string) => {
    const whole = integer.replace(/^0+/, "");
    const decimals = fraction.replace(/0+$/, "");
    if (decimals) return `${sign}${whole}.${decimals}`;
    return INTEGER_PROPERTY.test(property) ? match : `${sign}${whole || "0"}`;
  });
}

/** Drop the unit of zero lengths, except inside functions: `calc(0 + 1em)` is invalid. */
function dropZeroUnits(value: string): string {
  let depth = 0;
  return value
    .split(/([()])/)
    .map((part) => {
      if (part === "(") depth += 1;
      else if (part === ")") depth -= 1;
      else if (depth === 0) return part.replace(ZERO_LENGTH, "0");
      return part;
    })
    .join("");
}

function collapseBox(value: string): string {
  const [, sides, important] = /^([\s\S]*?)(\s*!\s*important)?$/i.exec(value) ?? [];
  if (!sides || /[()/,\uE000]/.test(sides)) return value;

  const parts = sides.trim().split(" ");
  if (parts.length > 4) return value;
  if (parts.length === 4 && parts[3] === parts[1]) parts.pop();
  if (parts.length === 3 && parts[2] === parts[0]) parts.pop();
  if (parts.length === 2 && parts[1] === parts[0]) parts.pop();
  return parts.join(" ") + (important ?? "");
}

function optimizeDeclaration(property: string, source: string): string {
  if (/progid:/i.test(source)) return `${property}:${source}`;

  let value = shortenDecimals(property, source.replace(HEX_COLOR, shortenHex));
  if (!NUMBER_OR_LENGTH_PROPERTY.test(property)) value = dropZeroUnits(value);
  if (BOX_PROPERTY.test(property)) value = collapseBox(value);
  return `${property}:${value}`;
}

/** Index just after the `}` that closes the block whose `{` is at `open`. */
function findBlockEnd(css: string, open: number): number {
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    else if (css[i] === "}" && --depth === 0) return i + 1;
  }
  return css.length;
}

/**
 * Shorten values, and remove empty rules and repeated declarations. Anything that
 * could change the cascade (merging rules, reordering, building shorthands) is left out.
 */
export function optimizeCss(css: string): string {
  const items: string[] = [];
  const declarations = new Map<string, number>();
  let position = 0;

  while (position < css.length) {
    const offset = css.slice(position).search(/[;{]/);
    const end = offset === -1 ? css.length : position + offset;
    const text = css.slice(position, end);

    if (css[end] === "{") {
      const blockEnd = findBlockEnd(css, end);
      if (CUSTOM_PROPERTY.test(text)) {
        items.push(css.slice(position, blockEnd));
      } else {
        const body = optimizeCss(css.slice(end + 1, blockEnd - 1)).replace(/;$/, "");
        if (body || !REMOVABLE_WHEN_EMPTY.test(text)) items.push(`${text}{${body}}`);
      }
      position = blockEnd;
      continue;
    }

    const [, property, value] = DECLARATION.exec(text) ?? [];
    const terminator = css[end] ?? "";
    if (property) {
      const declaration = optimizeDeclaration(property, value);
      // The last copy wins the cascade, so an identical earlier one has no effect.
      const earlier = declarations.get(declaration);
      if (earlier !== undefined) items[earlier] = "";
      declarations.set(declaration, items.length);
      items.push(declaration + terminator);
    } else {
      items.push(text + terminator);
    }
    position = end + 1;
  }

  return items.join("");
}
