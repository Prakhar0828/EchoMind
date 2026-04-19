import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { NoteSession } from "./note-types";
import { ensureNoteSessionShape } from "./session-shape";

const DB_NAME = "ai-note-taker";
const STORE = "sessions";
const DB_VERSION = 1;

interface NoteDB extends DBSchema {
  [STORE]: {
    key: string;
    value: NoteSession;
    indexes: { "by-recordedAt": number };
  };
}

let dbPromise: Promise<IDBPDatabase<NoteDB>> | null = null;

function getDb(): Promise<IDBPDatabase<NoteDB>> {
  if (!dbPromise) {
    dbPromise = openDB<NoteDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("by-recordedAt", "recordedAt");
      },
    });
  }
  return dbPromise;
}

export async function saveSession(session: NoteSession): Promise<void> {
  const db = await getDb();
  await db.put(STORE, session);
}

export async function getSession(id: string): Promise<NoteSession | null> {
  const db = await getDb();
  const raw = await db.get(STORE, id);
  if (!raw) return null;
  return ensureNoteSessionShape(raw);
}

export async function listSessions(): Promise<NoteSession[]> {
  const db = await getDb();
  const all = await db.getAll(STORE);
  return all
    .map((raw) => ensureNoteSessionShape(raw))
    .filter((s): s is NoteSession => s !== null)
    .sort((a, b) => b.recordedAt - a.recordedAt);
}

export async function deleteSession(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(STORE, id);
}
