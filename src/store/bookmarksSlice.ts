import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { Bookmark, FeedTag } from '../types';

export interface BookmarksState {
  items: Bookmark[];
  /** Фильтр ленты по тегу (ТЗ, вариант 8); null: без фильтра */
  tag: FeedTag | null;
}

const initialState: BookmarksState = {
  items: [],
  tag: null,
};

// TODO(Алиар): добавление и удаление закладки, селекторы, «Пойду».
// TODO(Алиар): селекторы отфильтрованных списков.
const bookmarksSlice = createSlice({
  name: 'bookmarks',
  initialState,
  reducers: {
    bookmarksRestored(state, action: PayloadAction<Bookmark[]>) {
      state.items = action.payload;
    },
    tagSelected(state, action: PayloadAction<FeedTag | null>) {
      state.tag = action.payload;
    },
  },
});

export const { bookmarksRestored, tagSelected } = bookmarksSlice.actions;
export const bookmarksReducer = bookmarksSlice.reducer;
