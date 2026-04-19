import { z } from "zod";

export const noteSectionSchema = z.object({
  heading: z.string(),
  content: z.string(),
});

export const structuredNoteResponseSchema = z.object({
  title: z.string(),
  sections: z.array(noteSectionSchema),
  actionItems: z.array(z.string()),
  tags: z.array(z.string()).optional().default([]),
});

export type StructuredNoteResponse = z.infer<typeof structuredNoteResponseSchema>;
