import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { fetchArticles } from '../services/articlesApi';
import type { Article, FeedTag } from '../types';

export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface ArticlesState {
  items: Article[];
  status: LoadStatus;
  error: string | null;
}

const initialState: ArticlesState = { items: [], status: 'idle', error: null };

/** Dev.to сам фильтрует по тегу, поэтому тег уходит в запрос. */
export const loadArticles = createAsyncThunk('articles/load', (tag: FeedTag | null) => fetchArticles(tag));

const articlesSlice = createSlice({
  name: 'articles',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadArticles.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadArticles.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'succeeded';
      })
      .addCase(loadArticles.rejected, (state, action) => {
        // Отмену (смена тега, уход с экрана) ошибкой не считаем: следом уже идёт новый запрос.
        if (action.meta.aborted) return;
        state.status = 'failed';
        state.error = action.error.message ?? 'Не удалось загрузить статьи';
      });
  },
});

export const articlesReducer = articlesSlice.reducer;
