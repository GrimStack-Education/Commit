import type { Bookmark } from '../types';

// TODO(Бека): хранение закладок и отметок «Пойду» в AsyncStorage.
export async function loadBookmarks(): Promise<Bookmark[]> {
  throw new Error('not implemented');
}

export async function saveBookmarks(bookmarks: Bookmark[]): Promise<void> {
  throw new Error('not implemented');
}

/** id событий с отметкой «Пойду». */
export async function loadGoingEventIds(): Promise<string[]> {
  throw new Error('not implemented');
}

export async function saveGoingEventIds(eventIds: string[]): Promise<void> {
  throw new Error('not implemented');
}
