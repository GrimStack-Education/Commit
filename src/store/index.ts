import { configureStore } from '@reduxjs/toolkit';

import { bookmarksReducer } from './bookmarksSlice';
import { filtersReducer } from './filtersSlice';

export const store = configureStore({
  reducer: {
    bookmarks: bookmarksReducer,
    filters: filtersReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
