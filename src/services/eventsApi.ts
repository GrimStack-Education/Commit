import type { TechEvent } from '../types';
import { getJson } from './http';

export async function fetchEvents(): Promise<TechEvent[]> {
  // Читаем при каждом запросе: Expo подставляет EXPO_PUBLIC_* при сборке, а тесты меняют значение на лету.
  const base = process.env.EXPO_PUBLIC_EVENTS_API_URL;
  if (!base) throw new Error('Не задан адрес MockAPI: заполните EXPO_PUBLIC_EVENTS_API_URL в .env');
  return getJson<TechEvent[]>(`${base}/events`);
}
