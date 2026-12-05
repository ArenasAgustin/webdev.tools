import { describe, it, expect } from "vitest";
import { filterTools, type ToolSearchItem } from "./filterTools";

const items: ToolSearchItem[] = [
  { id: "json", name: "JSON", keywords: ["formatter", "jsonpath"] },
  { id: "hash", name: "Hash", keywords: ["md5", "sha"] },
  { id: "timestamp", name: "Conversión de tiempo", keywords: ["epoch"] },
];

describe("filterTools", () => {
  it("returns every item in order for an empty or blank query", () => {
    expect(filterTools(items, "")).toEqual(items);
    expect(filterTools(items, "   ")).toEqual(items);
  });

  it("matches case-insensitively on the name", () => {
    expect(filterTools(items, "has").map((i) => i.id)).toEqual(["hash"]);
    expect(filterTools(items, "JSON").map((i) => i.id)).toEqual(["json"]);
  });

  it("ignores accents in both the query and the name", () => {
    expect(filterTools(items, "conversion").map((i) => i.id)).toEqual(["timestamp"]);
    expect(filterTools(items, "Conversión").map((i) => i.id)).toEqual(["timestamp"]);
  });

  it("matches on id and keywords", () => {
    expect(filterTools(items, "md5").map((i) => i.id)).toEqual(["hash"]);
    expect(filterTools(items, "epoch").map((i) => i.id)).toEqual(["timestamp"]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterTools(items, "zzz")).toEqual([]);
  });
});
