export type NoteSection = {
  heading: string;
  content: string;
};

export type NoteSession = {
  id: string;
  recordedAt: number;
  createdAt: number;
  transcript: string;
  title: string;
  sections: NoteSection[];
  actionItems: string[];
  tags: string[];
};
