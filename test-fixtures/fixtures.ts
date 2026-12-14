import type { Article, TechEvent } from '../src/types';

export const article: Article = {
  id: 1,
  title: 'Сертификат-пиннинг в React Native',
  description: 'Короткое описание статьи',
  coverImage: null,
  tags: ['reactnative', 'security', 'mobile', 'expo'],
  author: 'Agung Jaya',
  publishedAt: '2026-12-10T09:00:00.000Z',
  readingTimeMinutes: 5,
  url: 'https://dev.to/example/article',
};

export const event: TechEvent = {
  id: 'e1',
  title: 'Almaty React Native Meetup #14',
  description: 'Встреча React Native разработчиков',
  // Локальное время: 17 декабря 2026, 19:00.
  startsAt: new Date(2026, 11, 17, 19).toISOString(),
  city: 'Алматы',
  place: 'Digital Bridge',
  tags: ['reactnative'],
  url: null,
};

// Фиксированное «сейчас» (локальное): за 3 дня до события.
export const now = new Date(2026, 11, 14, 12);
