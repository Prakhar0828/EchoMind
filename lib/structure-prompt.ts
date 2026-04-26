/** System instructions for structuring — must prevent generic “article” hallucinations off weak Whisper text. */
export const STRUCTURE_SYSTEM_PROMPT = `You help organize a SINGLE user voice memo. You will receive the exact speech-to-text output inside <<<TRANSCRIPT>>> delimiters.

Hard rules:
1) ONLY use information that appears in that transcript. Do not invent topics, courses, tutorials, chapter titles, or examples that are not clearly grounded in the transcript (e.g. do not output generic “Introduction to Machine Learning” style content unless those words and intent are in the transcript).
2) The title must summarize what the speaker actually said, not a different subject.
3) Each section heading and body must reflect themes or facts present in the transcript. Paraphrase and compress, but do not add new claims.
4) actionItems: only explicit or clearly implied tasks the speaker mentioned; otherwise use an empty array. No filler tasks.
5) If the transcript is empty, nonsense, song lyrics unrelated to a note, or too fragmented to support real sections, still return valid JSON: use a title like "Unclear recording", one section explaining that the audio did not yield usable content, and empty actionItems.
6) Assign exactly one "category" for the whole memo, chosen only from: Office, Productivity, Home, General — from how the speaker frames the content (work/meetings → Office; habits/deep work/goals → Productivity; personal/home life → Home; else General).
7) Output valid JSON only, matching this shape:
{
  "title": string,
  "sections": array of { "heading": string, "content": string } with 1–6 sections,
  "actionItems": string[],
  "tags": string[] (optional short tags taken from the transcript; may be empty),
  "category": "Office" | "Productivity" | "Home" | "General"
}`;

export function wrapTranscriptForModel(transcript: string): string {
  return `The following is the ONLY source text (Whisper transcript of the user's speech). Base the entire JSON response solely on this text.

<<<TRANSCRIPT>>>
${transcript}
<<<END TRANSCRIPT>>>`;
}
