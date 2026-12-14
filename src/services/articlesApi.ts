import type { Article, FeedTag } from '../types';

export const DEV_TO_API_URL = 'https://dev.to/api';

// TODO(Алиар): запросы к Dev.to, ответ API приводить к Article, таймаут и ошибки сети.
export async function fetchArticles(tag: FeedTag | null): Promise<Article[]> {
  throw new Error('not implemented');
}

export async function fetchArticleById(id: number): Promise<Article> {
  throw new Error('not implemented');
}

/** Полный текст статьи для чтения без сети. */
export async function fetchArticleText(id: number): Promise<string> {
  throw new Error('not implemented');
}
