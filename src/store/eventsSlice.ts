import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';

import { fetchEvents } from '../services/eventsApi';
import type { TechEvent } from '../types';
import { sortEvents } from '../utils/sortEvents';
import type { LoadStatus } from './articlesSlice';
import type { RootState } from './index';

export interface EventsState {
  items: TechEvent[];
  status: LoadStatus;
  error: string | null;
}

const initialState: EventsState = { items: [], status: 'idle', error: null };

// Сортируем здесь, а не в редьюсере: порядок зависит от текущего времени, а редьюсер должен быть чистым.
export const loadEvents = createAsyncThunk('events/load', async () => sortEvents(await fetchEvents(), new Date()));

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadEvents.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadEvents.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'succeeded';
      })
      .addCase(loadEvents.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = 'failed';
        state.error = action.error.message ?? 'Не удалось загрузить события';
      });
  },
});

/** MockAPI не фильтрует по тегу, поэтому фильтруем здесь; тег хранится в bookmarksSlice (ТЗ). */
export const selectVisibleEvents = createSelector(
  [(state: RootState) => state.events.items, (state: RootState) => state.bookmarks.tag],
  (items, tag) => (tag === null ? items : items.filter((event) => event.tags.includes(tag))),
);

export const eventsReducer = eventsSlice.reducer;
