"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { listSessions } from "@/lib/idb";
import type { NoteSession } from "@/lib/note-types";

function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function formatDayHeading(ts: number): string {
  const d = new Date(ts);
  const today = new Date();
  const isToday =
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
  if (isToday) return "Today";
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(d);
}

function formatTime(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(ts));
}

export function SessionLibrary() {
  const pathname = usePathname();
  const [sessions, setSessions] = useState<NoteSession[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    void listSessions().then((list) => {
      if (!cancelled) setSessions(list);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    function onFocus() {
      void listSessions().then(setSessions);
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const grouped = useMemo(() => {
    if (!sessions) return [];
    const map = new Map<string, NoteSession[]>();
    for (const s of sessions) {
      const key = dayKey(s.recordedAt);
      const arr = map.get(key) ?? [];
      arr.push(s);
      map.set(key, arr);
    }
    return [...map.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [sessions]);

  return (
    <section
      id="library"
      className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 pb-24 md:px-10"
    >
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-headline text-2xl font-semibold text-on-background md:text-3xl">
            Library
          </h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Stored on this device in IndexedDB.
          </p>
        </div>
      </div>

      {sessions === null ? (
        <p className="text-sm text-on-surface-variant">Loading sessions…</p>
      ) : sessions.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-on-surface-variant outline outline-1 outline-outline-variant/10">
          No notes yet. Your processed sessions will appear here.
        </div>
      ) : (
        <div className="space-y-12">
          {grouped.map(([key, items]) => (
            <div key={key}>
              <h3 className="mb-4 font-headline text-xs font-bold uppercase tracking-[0.2em] text-secondary-fixed-dim">
                {items[0] ? formatDayHeading(items[0].recordedAt) : ""}
              </h3>
              <ul className="space-y-3">
                {items.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/session/${s.id}`}
                      className="glass-panel flex items-center justify-between gap-4 rounded-2xl px-5 py-4 outline outline-1 outline-outline-variant/10 transition hover:shadow-[var(--shadow-glow-cyan)] hover:outline-primary-container/20"
                    >
                      <div className="min-w-0 text-left">
                        <p className="truncate font-headline text-lg font-semibold text-on-background">
                          {s.title || "Untitled note"}
                        </p>
                        {s.actionItems.length > 0 ? (
                          <p className="mt-1 truncate text-xs text-secondary">
                            {s.actionItems.length} action item
                            {s.actionItems.length === 1 ? "" : "s"}
                          </p>
                        ) : (
                          <p className="mt-1 text-xs text-on-surface-variant">
                            No action items
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 rounded-full bg-surface-container-lowest px-3 py-1 text-xs text-on-surface-variant">
                        {formatTime(s.recordedAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
