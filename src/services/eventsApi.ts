import type { TechEvent } from '../types';

export const EVENTS_API_URL: string | undefined = process.env.EXPO_PUBLIC_EVENTS_API_URL;

// TODO(Алиар): запросы к MockAPI (ресурс events), проверка адреса, таймаут и ошибки сети.
export async function fetchEvents(): Promise<TechEvent[]> {
  throw new Error('not implemented');
}

export async function fetchEventById(id: string): Promise<TechEvent> {
  throw new Error('not implemented');
}
