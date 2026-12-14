import { combineReducers, configureStore } from '@reduxjs/toolkit';

import { articlesReducer } from './articlesSlice';
import { bookmarksReducer } from './bookmarksSlice';
import { eventsReducer } from './eventsSlice';

const rootReducer = combineReducers({
  articles: articlesReducer,
  events: eventsReducer,
  bookmarks: bookmarksReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/** Отдельная функция, чтобы тесты собирали свой store с нужными данными. */
export const makeStore = (preloadedState?: Partial<RootState>) => configureStore({ reducer: rootReducer, preloadedState });

export const store = makeStore();

export type AppDispatch = typeof store.dispatch;
