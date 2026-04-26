"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SessionActionChecklist } from "@/components/SessionActionChecklist";
import { getSession } from "@/lib/idb";
import type { NoteSession } from "@/lib/note-types";

function renderParagraphs(text: string) {
  const blocks = text.split(/\n\n+/).filter(Boolean);
  return blocks.map((block, i) => (
    <p key={i} className="whitespace-pre-wrap leading-relaxed text-on-surface-variant">
      {block}
    </p>
  ));
}

export function SessionDetail({ id }: { id: string }) {
  const [session, setSession] = useState<NoteSession | null | undefined>(
    undefined,
  );

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const s = await getSession(id);
      if (!cancelled) setSession(s);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (session === undefined) {
    return (
      <main className="mx-auto max-w-3xl flex-1 px-6 py-12 md:px-10">
        <p className="text-on-surface-variant">Loading…</p>
      </main>
    );
  }

  if (session === null) {
    return (
      <main className="mx-auto max-w-3xl flex-1 px-6 py-12 md:px-10">
        <p className="text-on-surface-variant">This note was not found on this device.</p>
        <Link
          href="/"
          className="mt-6 inline-flex text-sm font-medium text-primary-container hover:text-primary"
        >
          ← Back home
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl flex-1 px-6 py-10 pb-24 md:px-10">
      <Link
        href="/#library"
        className="text-sm font-medium text-primary-container hover:text-primary"
      >
        ← Library
      </Link>

      <header className="mt-8 space-y-4">
        <p className="inline-flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-surface-container-high px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-fixed-dim outline outline-1 outline-outline-variant/15">
            <span className="h-1.5 w-1.5 rounded-full bg-secondary shadow-[0_0_8px_#ebb2ff]" />
            Structured note
          </span>
          <span className="rounded-full bg-primary-container/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-primary-container outline outline-1 outline-primary-container/25">
            {session.category}
          </span>
        </p>
        <h1 className="font-headline text-3xl font-bold tracking-tight text-on-background md:text-4xl">
          {session.title}
        </h1>
        <p className="text-sm text-on-surface-variant">
          {new Intl.DateTimeFormat(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date(session.recordedAt))}
        </p>
      </header>

      <div className="mt-12 space-y-10">
        {session.sections.map((sec, idx) => (
          <article
            key={`${sec.heading}-${idx}`}
            className="glass-panel rounded-3xl p-8 outline outline-1 outline-outline-variant/10"
          >
            <h2 className="font-headline text-xl font-semibold text-primary md:text-2xl">
              {sec.heading}
            </h2>
            <div className="mt-4 space-y-3">{renderParagraphs(sec.content)}</div>
          </article>
        ))}

        <section className="glass-panel rounded-3xl p-8 outline outline-1 outline-outline-variant/10">
          <h2 className="font-headline text-xl font-semibold text-secondary md:text-2xl">
            Action items
          </h2>
          <p className="mt-1 text-xs text-on-surface-variant">
            Check items off as you complete them — progress is saved on this device.
          </p>
          <SessionActionChecklist
            session={session}
            onSaved={(next) => setSession(next)}
          />
        </section>

        <details className="group rounded-2xl bg-surface-container-low px-5 py-4 outline outline-1 outline-outline-variant/10">
          <summary className="cursor-pointer font-headline text-sm font-semibold text-on-surface-variant group-open:text-primary-container">
            Raw transcript
          </summary>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-on-surface-variant">
            {session.transcript}
          </p>
        </details>
      </div>
    </main>
  );
}
