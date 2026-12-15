
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Bookmark } from '../types';

const BOOKMARKS_KEY = '@commit/bookmarks';
const GOING_EVENTS_KEY = '@commit/going-events';

// Чтение массива из локального хранилища.
async function loadArray<T>(key: string): Promise<T[]> {
  const stored = await AsyncStorage.getItem(key);

  if (!stored) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(stored);

    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

// Сохранение закладок.
export async function loadBookmarks(): Promise<Bookmark[]> {
  return loadArray<Bookmark>(BOOKMARKS_KEY);
}

export async function saveBookmarks(
  bookmarks: Bookmark[],
): Promise<void> {
  await AsyncStorage.setItem(
    BOOKMARKS_KEY,
    JSON.stringify(bookmarks),
  );
}

// Хранение отметок «Пойду».
export async function loadGoingEventIds(): Promise<string[]> {
  return loadArray<string>(GOING_EVENTS_KEY);
}

export async function saveGoingEventIds(
  eventIds: string[],
): Promise<void> {
  await AsyncStorage.setItem(
    GOING_EVENTS_KEY,
    JSON.stringify(eventIds),
  );
}
