/** Max recording length to reduce timeouts and cost (milliseconds). */
export const MAX_RECORDING_MS = 15 * 60 * 1000;

/** Ignore stops shorter than this — very short clips often make Whisper hallucinate. */
export const MIN_RECORDING_MS = 1500;
