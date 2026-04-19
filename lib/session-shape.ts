import type { NoteSession } from "./note-types";

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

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

  const actionItems: string[] = Array.isArray(raw.actionItems)
    ? raw.actionItems.filter((t): t is string => typeof t === "string")
    : [];

  const tags: string[] = Array.isArray(raw.tags)
    ? raw.tags.filter((t): t is string => typeof t === "string")
    : [];

  return {
    id,
    recordedAt,
    createdAt,
    transcript,
    title,
    sections,
    actionItems,
    tags,
  };
}
