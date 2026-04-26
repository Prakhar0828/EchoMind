"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DayActionChecklist } from "@/components/DayActionChecklist";
import { NOTE_CATEGORIES, type NoteCategory } from "@/lib/categories";
import { listSessions } from "@/lib/idb";
import type { NoteSession } from "@/lib/note-types";

function dayKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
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
    year: "numeric",
  }).format(d);
}

function formatTime(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(ts));
}

type CategoryFilter = NoteCategory | "All";

export function SessionLibrary() {
  const pathname = usePathname();
  const [sessions, setSessions] = useState<NoteSession[] | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("All");

  const refresh = useCallback(() => {
    void listSessions().then(setSessions);
  }, []);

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
      refresh();
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);

  const filtered = useMemo(() => {
    if (!sessions) return [];
    if (categoryFilter === "All") return sessions;
    return sessions.filter((s) => s.category === categoryFilter);
  }, [sessions, categoryFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, NoteSession[]>();
    for (const s of filtered) {
      const key = dayKey(s.recordedAt);
      const arr = map.get(key) ?? [];
      arr.push(s);
      map.set(key, arr);
    }
    return [...map.entries()].sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0));
  }, [filtered]);

  return (
    <section
      id="library"
      className="mx-auto w-full max-w-5xl scroll-mt-28 px-6 pb-24 md:px-10"
    >
      <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-headline text-2xl font-semibold text-on-background md:text-3xl">
            Library · by day
          </h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Notes are grouped by the day you recorded them. Filter by category or
            use the daily checklist for all action items that day.
          </p>
        </div>
      </div>

      <div className="mb-8 flex flex-col gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">
          Category
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter("All")}
            className={
              categoryFilter === "All"
                ? "rounded-full bg-gradient-to-r from-primary to-primary-fixed-dim px-4 py-2 text-xs font-bold uppercase tracking-wider text-on-primary shadow-[var(--shadow-glow-cyan)]"
                : "rounded-full border border-outline-variant/20 bg-surface-container-low px-4 py-2 text-xs font-semibold uppercase tracking-wider text-on-surface-variant transition hover:border-secondary/40 hover:text-secondary"
            }
          >
            All
          </button>
          {NOTE_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategoryFilter(c)}
              className={
                categoryFilter === c
                  ? "rounded-full bg-gradient-to-r from-primary to-primary-fixed-dim px-4 py-2 text-xs font-bold uppercase tracking-wider text-on-primary shadow-[var(--shadow-glow-cyan)]"
                  : "rounded-full border border-outline-variant/20 bg-surface-container-low px-4 py-2 text-xs font-semibold uppercase tracking-wider text-on-surface-variant transition hover:border-secondary/40 hover:text-secondary"
              }
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {sessions === null ? (
        <p className="text-sm text-on-surface-variant">Loading sessions…</p>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-on-surface-variant outline outline-1 outline-outline-variant/10">
          {sessions.length === 0
            ? "No notes yet. Your processed sessions will appear here."
            : `No notes in ${categoryFilter === "All" ? "this view" : categoryFilter}.`}
        </div>
      ) : (
        <div className="space-y-12">
          {grouped.map(([key, items]) => (
            <div key={key}>
              <h3 className="mb-1 font-headline text-xs font-bold uppercase tracking-[0.2em] text-secondary-fixed-dim">
                {items[0] ? formatDayHeading(items[0].recordedAt) : ""}
              </h3>
              <p className="mb-4 text-[11px] text-on-surface-variant/80">{key}</p>
              <ul className="space-y-3">
                {items.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/session/${s.id}`}
                      className="glass-panel flex items-center justify-between gap-4 rounded-2xl px-5 py-4 outline outline-1 outline-outline-variant/10 transition hover:shadow-[var(--shadow-glow-cyan)] hover:outline-primary-container/20"
                    >
                      <div className="min-w-0 text-left">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-primary-container/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-container outline outline-1 outline-primary-container/20">
                            {s.category}
                          </span>
                        </div>
                        <p className="truncate font-headline text-lg font-semibold text-on-background">
                          {s.title || "Untitled note"}
                        </p>
                        {s.actionItems.length > 0 ? (
                          <p className="mt-1 truncate text-xs text-secondary">
                            {s.actionItems.filter((a) => !a.done).length} open ·{" "}
                            {s.actionItems.length} total action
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
              <DayActionChecklist sessions={items} onChanged={refresh} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
