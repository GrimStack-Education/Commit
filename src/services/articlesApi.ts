import type { Article, FeedTag } from '../types';
import { getJson } from './http';

const DEV_TO_API_URL = 'https://dev.to/api';

/** Поля Dev.to, которые нам нужны. */
interface DevToArticle {
  id: number;
  title: string;
  description: string;
  cover_image: string | null;
  tag_list: string[];
  user: { name: string };
  published_at: string;
  reading_time_minutes: number;
  url: string;
}

function toArticle(raw: DevToArticle): Article {
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    coverImage: raw.cover_image,
    tags: raw.tag_list,
    author: raw.user.name,
    publishedAt: raw.published_at,
    readingTimeMinutes: raw.reading_time_minutes,
    url: raw.url,
  };
}

export async function fetchArticles(tag: FeedTag | null): Promise<Article[]> {
  const query = tag ? `&tag=${tag}` : '';
  const list = await getJson<DevToArticle[]>(`${DEV_TO_API_URL}/articles?per_page=20${query}`);
  return list.map((raw) => toArticle(raw));
}

/** Полный текст статьи для чтения без сети. */
export async function fetchArticleText(id: number): Promise<string> {
  const raw = await getJson<{ body_markdown: string }>(`${DEV_TO_API_URL}/articles/${id}`);
  return raw.body_markdown;
}
