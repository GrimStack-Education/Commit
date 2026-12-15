
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { PassportEntry } from '../types';
import type { RootState } from './index';

export interface PassportState {
  entries: PassportEntry[];
}

const initialState: PassportState = {
  entries: [],
};

const passportSlice = createSlice({
  name: 'passport',
  initialState,
  reducers: {
    // Восстановление записей из локального хранилища.
    passportRestored(
      state,
      action: PayloadAction<PassportEntry[]>,
    ) {
      state.entries = action.payload;
    },
  },
});

export const { passportRestored } = passportSlice.actions;

export const selectPassportEntries = (state: RootState) =>
  state.passport.entries;

export const passportReducer = passportSlice.reducer;
