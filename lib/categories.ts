export const NOTE_CATEGORIES = [
  "Office",
  "Productivity",
  "Home",
  "General",
] as const;

export type NoteCategory = (typeof NOTE_CATEGORIES)[number];

export function normalizeCategory(value: string): NoteCategory {
  const t = value.trim();
  const hit = NOTE_CATEGORIES.find(
    (c) => c.toLowerCase() === t.toLowerCase(),
  );
  return hit ?? "General";
}
