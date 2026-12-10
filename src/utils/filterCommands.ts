import type { Command, CommandGroup, CommandSection } from "@/types/command";

/** Lowercase and strip diacritics so "conversion" matches "Conversión". */
function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Substring match over label, id and keywords, ignoring case and accents. */
export function matchesQuery(command: Command, needle: string): boolean {
  return [command.label, command.id, ...(command.keywords ?? [])].some((field) =>
    normalize(field).includes(needle),
  );
}

/**
 * Filters commands by query and buckets them into sections following `order`.
 * Empty sections are dropped, insertion order is kept inside a group and a blank
 * query returns every command whose group is part of `order`.
 */
export function filterCommands(
  commands: readonly Command[],
  query: string,
  order: readonly CommandGroup[],
): CommandSection[] {
  const needle = normalize(query.trim());
  const matching = needle === "" ? commands : commands.filter((c) => matchesQuery(c, needle));
  return order
    .map((group) => ({ group, commands: matching.filter((c) => c.group === group) }))
    .filter((section) => section.commands.length > 0);
}

/** Flat list of the commands in section order; indexes the active option. */
export function flattenSections(sections: readonly CommandSection[]): Command[] {
  return sections.flatMap((section) => section.commands);
}
