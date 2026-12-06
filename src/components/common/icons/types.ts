/** SVG child element on a 24x24 grid: [tag, attributes]. */
export type IconNode = readonly (readonly [
  "path" | "circle" | "ellipse" | "line" | "rect" | "polyline",
  Readonly<Record<string, string>>,
])[];
