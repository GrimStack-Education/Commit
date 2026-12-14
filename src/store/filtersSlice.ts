import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { FeedTag } from '../types';

export interface FiltersState {
  /** null: без фильтра */
  tag: FeedTag | null;
}

const initialState: FiltersState = {
  tag: null,
};

// TODO(Алиар): селекторы отфильтрованных списков.
// TODO(Алиар): слайсы статей и событий (createAsyncThunk, статусы idle/loading/succeeded/failed).
const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    tagSelected(state, action: PayloadAction<FeedTag | null>) {
      state.tag = action.payload;
    },
  },
});

export const { tagSelected } = filtersSlice.actions;
export const filtersReducer = filtersSlice.reducer;
