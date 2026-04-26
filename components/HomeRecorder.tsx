"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { actionStringsToItems } from "@/lib/action-items";
import { normalizeCategory } from "@/lib/categories";
import { saveSession } from "@/lib/idb";
import type { NoteSession } from "@/lib/note-types";
import { MAX_RECORDING_MS, MIN_RECORDING_MS } from "@/lib/recording-constants";
import { MicIcon, StopIcon } from "@/components/icons";

type Phase =
  | "idle"
  | "recording"
  | "transcribing"
  | "structuring"
  | "error";

function pickMimeType(): string | undefined {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c)) {
      return c;
    }
  }
  return undefined;
}

export function HomeRecorder() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cleanupStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const clearTimers = useCallback(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
    if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
    maxTimerRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      cleanupStream();
    };
  }, [cleanupStream, clearTimers]);

  const stopRecordingAndProcess = useCallback(async (): Promise<Blob> => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === "inactive") {
      throw new Error("No active recording");
    }

    return new Promise<Blob>((resolve, reject) => {
      recorder.onerror = () => reject(new Error("Recording failed"));
      recorder.onstop = () => {
        const mime = recorder.mimeType || pickMimeType() || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        chunksRef.current = [];
        resolve(blob);
      };
      recorder.stop();
    });
  }, []);

  const assertMinRecordingDuration = useCallback(() => {
    const start = startedAtRef.current;
    if (!start) return;
    const elapsed = Date.now() - start;
    if (elapsed < MIN_RECORDING_MS) {
      throw new Error(
        `Speak for at least ${Math.ceil(MIN_RECORDING_MS / 1000)} seconds before stopping — very short clips often produce wrong text.`,
      );
    }
  }, []);

  const processBlob = useCallback(
    async (blob: Blob) => {
      assertMinRecordingDuration();
      setPhase("transcribing");
      setErrorMessage(null);

      const fd = new FormData();
      fd.append("audio", blob, "recording.webm");

      const tr = await fetch("/api/transcribe", { method: "POST", body: fd });
      const trJson: unknown = await tr.json();
      if (!tr.ok) {
        const msg =
          typeof trJson === "object" &&
          trJson &&
          "error" in trJson &&
          typeof (trJson as { error: unknown }).error === "string"
            ? (trJson as { error: string }).error
            : "Transcription failed";
        throw new Error(msg);
      }
      const transcript =
        typeof trJson === "object" &&
        trJson &&
        "transcript" in trJson &&
        typeof (trJson as { transcript: unknown }).transcript === "string"
          ? (trJson as { transcript: string }).transcript
          : "";
      if (!transcript.trim()) {
        throw new Error("No speech detected. Try again closer to the mic.");
      }

      setPhase("structuring");
      const st = await fetch("/api/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const stJson: unknown = await st.json();
      if (!st.ok) {
        const msg =
          typeof stJson === "object" &&
          stJson &&
          "error" in stJson &&
          typeof (stJson as { error: unknown }).error === "string"
            ? (stJson as { error: string }).error
            : "Structuring failed";
        throw new Error(msg);
      }

      const data = stJson as {
        title: string;
        sections: NoteSession["sections"];
        actionItems: string[];
        tags?: string[];
        category?: string;
      };

      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      const now = Date.now();
      const session: NoteSession = {
        id,
        recordedAt: startedAtRef.current ?? now,
        createdAt: now,
        transcript,
        title: data.title,
        sections: Array.isArray(data.sections) ? data.sections : [],
        actionItems: actionStringsToItems(
          Array.isArray(data.actionItems) ? data.actionItems : [],
        ),
        tags: Array.isArray(data.tags) ? data.tags : [],
        category: normalizeCategory(String(data.category ?? "General")),
      };

      await saveSession(session);
      setPhase("idle");
      setElapsedMs(0);
      router.push(`/session/${id}`);
    },
    [assertMinRecordingDuration, router],
  );

  const startRecording = useCallback(async () => {
    setErrorMessage(null);
    setPhase("idle");
    if (!navigator.mediaDevices?.getUserMedia) {
      setPhase("error");
      setErrorMessage("Microphone is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = pickMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.start(250);
      startedAtRef.current = Date.now();
      setPhase("recording");
      setElapsedMs(0);

      tickRef.current = setInterval(() => {
        const start = startedAtRef.current;
        if (!start) return;
        setElapsedMs(Date.now() - start);
      }, 200);

      maxTimerRef.current = setTimeout(async () => {
        if (mediaRecorderRef.current?.state === "recording") {
          clearTimers();
          try {
            const blob = await stopRecordingAndProcess();
            cleanupStream();
            mediaRecorderRef.current = null;
            await processBlob(blob);
          } catch (e) {
            setPhase("error");
            setErrorMessage(e instanceof Error ? e.message : "Processing failed");
            cleanupStream();
            mediaRecorderRef.current = null;
          }
        }
      }, MAX_RECORDING_MS);
    } catch {
      setPhase("error");
      setErrorMessage("Could not access the microphone. Check permissions.");
    }
  }, [cleanupStream, clearTimers, processBlob, stopRecordingAndProcess]);

  const toggle = useCallback(async () => {
    if (phase === "recording") {
      clearTimers();
      try {
        const blob = await stopRecordingAndProcess();
        cleanupStream();
        mediaRecorderRef.current = null;
        await processBlob(blob);
      } catch (e) {
        setPhase("error");
        setErrorMessage(e instanceof Error ? e.message : "Processing failed");
        cleanupStream();
        mediaRecorderRef.current = null;
      }
      return;
    }

    if (phase === "transcribing" || phase === "structuring") return;

    if (phase === "error") {
      setPhase("idle");
    }

    await startRecording();
  }, [cleanupStream, clearTimers, phase, processBlob, startRecording, stopRecordingAndProcess]);

  const busy = phase === "transcribing" || phase === "structuring";
  const recording = phase === "recording";

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, "0")}`;
  };

  return (
    <section className="relative flex flex-col items-center gap-10 px-6 pb-16 pt-6">
      <div
        className="pointer-events-none absolute inset-0 -z-10 mx-auto max-w-lg opacity-90"
        aria-hidden
      >
        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-primary-container/10 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-secondary-container/10 blur-[100px]" />
      </div>

      <div className="max-w-xl text-center space-y-4">
        <p className="inline-flex items-center gap-2 rounded-full bg-surface-container-high px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-fixed-dim outline outline-1 outline-outline-variant/15">
          <span className="h-1.5 w-1.5 rounded-full bg-secondary shadow-[0_0_8px_#ebb2ff]" />
          One tap capture
        </p>
        <h1 className="font-headline text-4xl font-bold tracking-tight text-on-background md:text-5xl">
          Speak freely.{" "}
          <span className="text-gradient-primary">EchoMind</span> structures it.
        </h1>
        <p className="text-on-surface-variant text-base leading-relaxed">
          Tap once to record, tap again to finish. We transcribe with Whisper, then
          format summaries, headings, and action items locally on your device.
        </p>
      </div>

      <div className="glass-panel relative flex w-full max-w-md flex-col items-center gap-8 rounded-[2.5rem] p-10 outline outline-1 outline-outline-variant/10 shadow-[var(--shadow-glow-cyan)]">
        <div className="flex h-24 items-end justify-center gap-1">
          {[8, 16, 24, 32, 24, 16, 12, 20, 28, 18, 10, 22].map((h, i) => (
            <span
              key={i}
              className={`w-1 rounded-full bg-gradient-to-t from-primary-container to-primary transition-[height,opacity] duration-300 ${
                recording || busy ? "opacity-100" : "opacity-40"
              }`}
              style={{
                height: recording || busy ? `${h + (i % 3) * 6}px` : `${h * 0.45}px`,
                animationDelay: `${i * 60}ms`,
              }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => void toggle()}
          disabled={busy}
          aria-pressed={recording}
          aria-label={recording ? "Stop recording" : "Start recording"}
          className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-fixed-dim text-on-primary shadow-[var(--shadow-glow-cyan)] outline outline-4 outline-background transition hover:shadow-[var(--shadow-glow-hover)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? (
            <span className="font-headline text-sm font-semibold">…</span>
          ) : recording ? (
            <StopIcon className="h-10 w-10" />
          ) : (
            <MicIcon className="h-11 w-11" />
          )}
        </button>

        <div className="text-center text-sm text-on-surface-variant">
          {busy ? (
            <p>
              {phase === "transcribing"
                ? "Transcribing audio…"
                : "Structuring your note…"}
            </p>
          ) : recording ? (
            <p className="font-mono text-primary-container">
              Recording {formatTime(elapsedMs)}
              <span className="mt-1 block text-xs text-on-surface-variant">
                Max {formatTime(MAX_RECORDING_MS)}
              </span>
            </p>
          ) : (
            <p>Tap the mic to start. Tap again to stop and save.</p>
          )}
        </div>
      </div>

      {errorMessage ? (
        <p
          className="max-w-md rounded-2xl bg-error-container/20 px-4 py-3 text-center text-sm text-error"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
    </section>
  );
}
