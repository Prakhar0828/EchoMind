import type { NoteCategory } from "./categories";

export type NoteSection = {
  heading: string;
  content: string;
};

export type ActionItem = {
  id: string;
  text: string;
  done: boolean;
};

export type NoteSession = {
  id: string;
  recordedAt: number;
  createdAt: number;
  transcript: string;
  title: string;
  sections: NoteSection[];
  actionItems: ActionItem[];
  tags: string[];
  category: NoteCategory;
};
