import type { TechEvent } from '../types';
import { getJson } from './http';

// Читаем при каждом запросе: Expo подставляет EXPO_PUBLIC_* при сборке, а тесты меняют значение на лету.
function eventsUrl(path = ''): string {
  const base = process.env.EXPO_PUBLIC_EVENTS_API_URL;
  if (!base) throw new Error('Не задан адрес MockAPI: заполните EXPO_PUBLIC_EVENTS_API_URL в .env');
  return `${base}/events${path}`;
}

export async function fetchEvents(): Promise<TechEvent[]> {
  return getJson<TechEvent[]>(eventsUrl());
}

export async function fetchEventById(id: string): Promise<TechEvent> {
  return getJson<TechEvent>(eventsUrl(`/${encodeURIComponent(id)}`));
}
