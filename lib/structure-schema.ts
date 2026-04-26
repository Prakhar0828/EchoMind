import { z } from "zod";
import { normalizeCategory } from "./categories";

export const noteSectionSchema = z.object({
  heading: z.string(),
  content: z.string(),
});

const categoryEnum = z.enum(["Office", "Productivity", "Home", "General"]);

export const structuredNoteResponseSchema = z.object({
  title: z.string(),
  sections: z.array(noteSectionSchema),
  actionItems: z.array(z.string()),
  tags: z.array(z.string()).optional().default([]),
  category: z
    .string()
    .transform((s) => normalizeCategory(s))
    .pipe(categoryEnum),
});

export type StructuredNoteResponse = z.infer<typeof structuredNoteResponseSchema>;
