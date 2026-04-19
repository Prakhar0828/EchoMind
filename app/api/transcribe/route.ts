import OpenAI from "openai";
import { toFile } from "openai/uploads";
import { requireOpenAIApiKey } from "@/lib/server-env";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const apiKey = requireOpenAIApiKey();
    const formData = await request.formData();
    const audio = formData.get("audio");
    if (!(audio instanceof File)) {
      return Response.json({ error: "Missing audio file" }, { status: 400 });
    }

    const buffer = Buffer.from(await audio.arrayBuffer());
    if (buffer.byteLength === 0) {
      return Response.json({ error: "Empty audio" }, { status: 400 });
    }

    const mime = audio.type || "audio/webm";
    const openai = new OpenAI({ apiKey });
    const file = await toFile(buffer, "recording.webm", { type: mime });

    const transcription = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
    });

    const transcript =
      typeof transcription.text === "string" ? transcription.text : "";
    return Response.json({ transcript });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Transcription failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
