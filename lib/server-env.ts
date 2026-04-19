export function requireOpenAIApiKey(): string {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
  return key;
}

export function getStructureModel(): string {
  return process.env.OPENAI_STRUCTURE_MODEL ?? "gpt-4o";
}
