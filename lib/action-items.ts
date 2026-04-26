import type { ActionItem } from "./note-types";

/** New sessions: stable random ids in the browser. */
export function actionStringsToItems(texts: string[]): ActionItem[] {
  return texts.map((text) => ({
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `ai-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    done: false,
  }));
}
