import type { Article, FeedTag } from '../types';
import { getJson } from './http';

export const DEV_TO_API_URL = 'https://dev.to/api';

/** Поля Dev.to, которые нам нужны. В списке tag_list — массив, в одной статье — строка, а массив лежит в tags. */
interface DevToArticle {
  id: number;
  title: string;
  description: string;
  cover_image: string | null;
  user: { name: string };
  published_at: string;
  reading_time_minutes: number;
  url: string;
}
type DevToListItem = DevToArticle & { tag_list: string[] };
type DevToFullArticle = DevToArticle & { tags: string[]; body_markdown: string };

function toArticle(raw: DevToArticle, tags: string[]): Article {
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    coverImage: raw.cover_image,
    tags,
    author: raw.user.name,
    publishedAt: raw.published_at,
    readingTimeMinutes: raw.reading_time_minutes,
    url: raw.url,
  };
}

export async function fetchArticles(tag: FeedTag | null): Promise<Article[]> {
  const query = tag ? `&tag=${tag}` : '';
  const list = await getJson<DevToListItem[]>(`${DEV_TO_API_URL}/articles?per_page=20${query}`);
  return list.map((raw) => toArticle(raw, raw.tag_list));
}

const fetchFull = (id: number) => getJson<DevToFullArticle>(`${DEV_TO_API_URL}/articles/${id}`);

export async function fetchArticleById(id: number): Promise<Article> {
  const raw = await fetchFull(id);
  return toArticle(raw, raw.tags);
}

/** Полный текст статьи для чтения без сети. */
export async function fetchArticleText(id: number): Promise<string> {
  return (await fetchFull(id)).body_markdown;
}
