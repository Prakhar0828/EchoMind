"use client";

import Link from "next/link";
import { saveSession } from "@/lib/idb";
import type { NoteSession } from "@/lib/note-types";

export function DayActionChecklist({
  sessions,
  onChanged,
}: {
  sessions: NoteSession[];
  onChanged: () => void;
}) {
  const rows = sessions.flatMap((s) =>
    s.actionItems.map((item) => ({ session: s, item })),
  );
  if (rows.length === 0) return null;

  async function toggle(sessionId: string, itemId: string) {
    const target = sessions.find((x) => x.id === sessionId);
    if (!target) return;
    const next: NoteSession = {
      ...target,
      actionItems: target.actionItems.map((a) =>
        a.id === itemId ? { ...a, done: !a.done } : a,
      ),
    };
    await saveSession(next);
    onChanged();
  }

  return (
    <div className="mt-6 rounded-2xl border border-outline-variant/15 bg-surface-container-low/40 px-4 py-4 outline outline-1 outline-outline-variant/10">
      <h4 className="font-headline text-xs font-bold uppercase tracking-[0.18em] text-secondary-fixed-dim">
        Action checklist · this day
      </h4>
      <ul className="mt-3 space-y-2">
        {rows.map(({ session, item }) => (
          <li key={`${session.id}-${item.id}`}>
            <label className="flex cursor-pointer items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => void toggle(session.id, item.id)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-secondary"
              />
              <span>
                <Link
                  href={`/session/${session.id}`}
                  className="font-medium text-primary-container hover:underline"
                >
                  {session.title || "Untitled"}
                </Link>
                <span className="text-on-surface-variant"> — </span>
                <span
                  className={
                    item.done
                      ? "text-on-surface-variant line-through"
                      : "text-on-surface"
                  }
                >
                  {item.text}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
