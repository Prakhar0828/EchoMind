import OpenAI from "openai";
import { z } from "zod";
import { STRUCTURE_SYSTEM_PROMPT, wrapTranscriptForModel } from "@/lib/structure-prompt";
import { structuredNoteResponseSchema } from "@/lib/structure-schema";
import { getStructureModel, requireOpenAIApiKey } from "@/lib/server-env";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  transcript: z.string().min(1, "transcript is required").max(32000),
});

export async function POST(request: Request) {
  try {
    const apiKey = requireOpenAIApiKey();
    const json: unknown = await request.json();
    const parsedBody = bodySchema.safeParse(json);
    if (!parsedBody.success) {
      return Response.json(
        { error: parsedBody.error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    const { transcript } = parsedBody.data;

    const openai = new OpenAI({ apiKey });
    const model = getStructureModel();

    const completion = await openai.chat.completions.create({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: STRUCTURE_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: wrapTranscriptForModel(transcript),
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) {
      return Response.json({ error: "Empty model response" }, { status: 502 });
    }

    let data: unknown;
    try {
      data = JSON.parse(raw) as unknown;
    } catch {
      return Response.json({ error: "Model returned non-JSON" }, { status: 502 });
    }

    const structured = structuredNoteResponseSchema.safeParse(data);
    if (!structured.success) {
      return Response.json(
        { error: "Invalid structured output", issues: structured.error.flatten() },
        { status: 502 },
      );
    }

    return Response.json(structured.data);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Structuring failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
