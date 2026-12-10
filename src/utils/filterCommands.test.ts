import { describe, it, expect } from "vitest";
import type { Command } from "@/types/command";
import { filterCommands, flattenSections } from "./filterCommands";

const cmd = (id: string, group: Command["group"], label: string, keywords?: string[]): Command => ({
  id,
  group,
  label,
  keywords,
  run: () => undefined,
});

const commands: Command[] = [
  cmd("tool:json", "tools", "JSON", ["formatter", "jsonpath"]),
  cmd("tool:hash", "tools", "Hash", ["md5", "sha"]),
  cmd("tool:timestamp", "tools", "Conversión de tiempo", ["epoch"]),
  cmd("action:format", "actions", "Formatear"),
  cmd("app:tips", "app", "Consejos"),
];

const ids = (query: string, order: Command["group"][] = ["actions", "tools", "app"]) =>
  flattenSections(filterCommands(commands, query, order)).map((c) => c.id);

describe("filterCommands", () => {
  it("returns every command grouped in the given order for a blank query", () => {
    expect(ids("")).toEqual([
      "action:format",
      "tool:json",
      "tool:hash",
      "tool:timestamp",
      "app:tips",
    ]);
    expect(ids("   ")).toHaveLength(5);
  });

  it("honors the order parameter", () => {
    expect(ids("", ["tools", "app", "actions"])[0]).toBe("tool:json");
    expect(filterCommands(commands, "", ["app", "tools", "actions"]).map((s) => s.group)).toEqual([
      "app",
      "tools",
      "actions",
    ]);
  });

  it("matches case-insensitively on the label", () => {
    expect(ids("has")).toEqual(["tool:hash"]);
    expect(ids("JSON")).toEqual(["tool:json"]);
  });

  it("ignores accents in both the query and the label", () => {
    expect(ids("conversion")).toEqual(["tool:timestamp"]);
    expect(ids("Conversión")).toEqual(["tool:timestamp"]);
    expect(ids("FORMATÉAR")).toEqual(["action:format"]);
  });

  it("matches on id and keywords", () => {
    expect(ids("md5")).toEqual(["tool:hash"]);
    expect(ids("epoch")).toEqual(["tool:timestamp"]);
    expect(ids("tool:hash")).toEqual(["tool:hash"]);
  });

  it("drops empty sections and returns no sections when nothing matches", () => {
    expect(
      filterCommands(commands, "md5", ["actions", "tools", "app"]).map((s) => s.group),
    ).toEqual(["tools"]);
    expect(filterCommands(commands, "zzz", ["actions", "tools", "app"])).toEqual([]);
  });

  it("ignores commands whose group is not in the order", () => {
    expect(ids("", ["tools"])).toEqual(["tool:json", "tool:hash", "tool:timestamp"]);
  });
});

describe("flattenSections", () => {
  it("concatenates section commands in order", () => {
    const sections = filterCommands(commands, "", ["tools", "app"]);
    expect(flattenSections(sections).map((c) => c.id)).toEqual([
      "tool:json",
      "tool:hash",
      "tool:timestamp",
      "app:tips",
    ]);
  });
});
