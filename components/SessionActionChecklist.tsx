"use client";

import { saveSession } from "@/lib/idb";
import type { NoteSession } from "@/lib/note-types";

type Props = {
  session: NoteSession;
  onSaved: (next: NoteSession) => void;
};

export function SessionActionChecklist({ session, onSaved }: Props) {
  if (session.actionItems.length === 0) {
    return <p className="text-sm text-on-surface-variant">None detected.</p>;
  }

  const toggle = async (itemId: string) => {
    const next: NoteSession = {
      ...session,
      actionItems: session.actionItems.map((a) =>
        a.id === itemId ? { ...a, done: !a.done } : a,
      ),
    };
    await saveSession(next);
    onSaved(next);
  };

  return (
    <ul className="mt-4 space-y-3">
      {session.actionItems.map((item) => (
        <li key={item.id}>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl px-1 py-2 transition hover:bg-surface-container-low/60">
            <input
              type="checkbox"
              checked={item.done}
              onChange={() => void toggle(item.id)}
              className="mt-1 h-4 w-4 shrink-0 accent-secondary"
            />
            <span
              className={
                item.done
                  ? "text-sm text-on-surface-variant line-through decoration-on-surface-variant/50"
                  : "text-sm leading-relaxed text-on-surface"
              }
            >
              {item.text}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
