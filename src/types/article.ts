export interface Article {
  id: number;
  title: string;
  description: string;
  coverImage: string | null;
  tags: string[];
  author: string;
  /** ISO 8601 */
  publishedAt: string;
  readingTimeMinutes: number;
  url: string;
}
