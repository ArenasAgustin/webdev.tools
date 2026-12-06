export interface ToolSearchItem {
  id: string;
  name: string;
  keywords?: readonly string[];
}

/** Lowercase and strip diacritics so "conversion" matches "Conversión". */
function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * Filters tools by a substring match over name, id and keywords, ignoring case and
 * accents. A blank query returns every item in its original order.
 */
export function filterTools<T extends ToolSearchItem>(items: readonly T[], query: string): T[] {
  const needle = normalize(query.trim());
  if (needle === "") return [...items];
  return items.filter((item) =>
    [item.name, item.id, ...(item.keywords ?? [])].some((field) =>
      normalize(field).includes(needle),
    ),
  );
}
