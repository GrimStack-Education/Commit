import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { Bookmark, BookmarkRef, FeedTag } from '../types';
import type { RootState } from './index';

export interface BookmarksState {
  /** Закладка хранит копию объекта, чтобы открываться без сети. Новые — первыми. */
  items: Bookmark[];
  goingEventIds: string[];
  /** Фильтр ленты по тегу (ТЗ, вариант 8); null: без фильтра */
  tag: FeedTag | null;
}

const initialState: BookmarksState = {
  items: [],
  goingEventIds: [],
  tag: null,
};

/** Закладка → ссылка на материал: по ней ищем и сравниваем, kind обязателен (id статьи и события могут совпасть). */
export function toRef(bookmark: Bookmark): BookmarkRef {
  return bookmark.kind === 'article'
    ? { kind: 'article', id: bookmark.article.id }
    : { kind: 'event', id: bookmark.event.id };
}

const matches = (ref: BookmarkRef) => (bookmark: Bookmark) => {
  const own = toRef(bookmark);
  return own.kind === ref.kind && own.id === ref.id;
};

const bookmarksSlice = createSlice({
  name: 'bookmarks',
  initialState,
  reducers: {
    bookmarkToggled(state, action: PayloadAction<Bookmark>) {
      const index = state.items.findIndex(matches(toRef(action.payload)));
      if (index === -1) state.items.unshift(action.payload);
      else state.items.splice(index, 1);
    },
    goingToggled(state, action: PayloadAction<string>) {
      const index = state.goingEventIds.indexOf(action.payload);
      if (index === -1) state.goingEventIds.push(action.payload);
      else state.goingEventIds.splice(index, 1);
    },
    bookmarksRestored(state, action: PayloadAction<Bookmark[]>) {
      state.items = action.payload;
    },
    goingRestored(state, action: PayloadAction<string[]>) {
      state.goingEventIds = action.payload;
    },
    tagSelected(state, action: PayloadAction<FeedTag | null>) {
      state.tag = action.payload;
    },
  },
});

export const selectBookmark = (state: RootState, ref: BookmarkRef): Bookmark | undefined =>
  state.bookmarks.items.find(matches(ref));

export const selectIsBookmarked = (state: RootState, ref: BookmarkRef): boolean => selectBookmark(state, ref) !== undefined;

export const selectIsGoing = (state: RootState, eventId: string): boolean => state.bookmarks.goingEventIds.includes(eventId);

export const { bookmarkToggled, goingToggled, bookmarksRestored, goingRestored, tagSelected } = bookmarksSlice.actions;
export const bookmarksReducer = bookmarksSlice.reducer;
