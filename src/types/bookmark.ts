import type { Article } from './article';
import type { TechEvent } from './event';

/** Ссылка на материал: то, что передаём в навигацию и по чему ищем закладку. */
export type BookmarkRef =
  | { kind: 'article'; id: number }
  | { kind: 'event'; id: string };

/** Закладка хранит копию объекта, чтобы читать её без сети. */
export type Bookmark =
  | { kind: 'article'; article: Article }
  | { kind: 'event'; event: TechEvent };
