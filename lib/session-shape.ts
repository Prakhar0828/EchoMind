import { normalizeCategory, type NoteCategory } from "./categories";
import type { ActionItem, NoteSession } from "./note-types";

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

function migrateActionItems(
  sessionId: string,
  raw: unknown,
): NoteSession["actionItems"] {
  if (!Array.isArray(raw)) return [];

  const out: ActionItem[] = [];
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (typeof entry === "string") {
      out.push({
        id: `legacy-${sessionId}-${i}`,
        text: entry,
        done: false,
      });
      continue;
    }
    if (!isObject(entry)) continue;
    const text = typeof entry.text === "string" ? entry.text : "";
    if (!text.trim()) continue;
    const id =
      typeof entry.id === "string" && entry.id.length > 0
        ? entry.id
        : `legacy-${sessionId}-${i}`;
    const done = typeof entry.done === "boolean" ? entry.done : false;
    out.push({ id, text, done });
  }
  return out;
}

function migrateCategory(raw: unknown): NoteCategory {
  if (typeof raw !== "string") return "General";
  return normalizeCategory(raw);
}

export function ensureNoteSessionShape(raw: unknown): NoteSession | null {
  if (!isObject(raw)) return null;
  const id = typeof raw.id === "string" ? raw.id : null;
  const recordedAt =
    typeof raw.recordedAt === "number" ? raw.recordedAt : null;
  const createdAt = typeof raw.createdAt === "number" ? raw.createdAt : null;
  const transcript = typeof raw.transcript === "string" ? raw.transcript : "";
  const title = typeof raw.title === "string" ? raw.title : "Untitled note";
  if (!id || recordedAt === null || createdAt === null) return null;

  const sections: NoteSession["sections"] = Array.isArray(raw.sections)
    ? raw.sections
        .map((s) =>
          isObject(s) &&
          typeof s.heading === "string" &&
          typeof s.content === "string"
            ? { heading: s.heading, content: s.content }
            : null,
        )
        .filter((s): s is NoteSession["sections"][number] => s !== null)
    : [];

  const actionItems = migrateActionItems(id, raw.actionItems);

  const tags: string[] = Array.isArray(raw.tags)
    ? raw.tags.filter((t): t is string => typeof t === "string")
    : [];

  const category = migrateCategory(raw.category);

  return {
    id,
    recordedAt,
    createdAt,
    transcript,
    title,
    sections,
    actionItems,
    tags,
    category,
  };
}
