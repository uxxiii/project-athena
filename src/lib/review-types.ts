export type ReviewStatus = "pending" | "published" | "featured" | "archived";

export const REVIEW_TOPICS = [
  "Politics, Governance & IR",
  "Philosophy, Ethics & Society",
  "Economics, Business & Public Policy",
  "History, Culture & Literature",
  "Science, Technology & Innovation",
  "Personal Reflections & Creative Writing",
  "Unconventional Ideas & Unpopular Opinions",
] as const;

export const REVIEW_CONTENT_TYPES = [
  "Opinion Article",
  "Argumentative Essay",
  "Personal Reflection",
  "Short Story / Creative Writing",
  "Research-Based Article",
  "Thought-Provoking Idea",
] as const;

export interface ReviewSubmission {
  id: string;
  slug: string;
  title: string;
  authorName: string;
  authorEmail: string;
  institution: string;
  authorBio: string;
  topic: string;
  contentType: string;
  excerpt: string;
  content: string;
  externalDocUrl?: string;
  wordCount: number;
  readingTimeMinutes: number;
  status: ReviewStatus;
  featuredAt?: string;
  featuredUntil?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewStore {
  submissions: ReviewSubmission[];
  updatedAt: string;
}
