import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { Bookmark } from '../types';

export interface BookmarksState {
  items: Bookmark[];
}

const initialState: BookmarksState = {
  items: [],
};

// TODO(Алиар): добавление и удаление закладки, селекторы, «Пойду».
const bookmarksSlice = createSlice({
  name: 'bookmarks',
  initialState,
  reducers: {
    bookmarksRestored(state, action: PayloadAction<Bookmark[]>) {
      state.items = action.payload;
    },
  },
});

export const { bookmarksRestored } = bookmarksSlice.actions;
export const bookmarksReducer = bookmarksSlice.reducer;
