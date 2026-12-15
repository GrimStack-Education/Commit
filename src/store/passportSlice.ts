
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

    // Добавление или обновление записи мероприятия.
    passportEntrySaved(
      state,
      action: PayloadAction<PassportEntry>,
    ) {
      const entry = action.payload;

      const index = state.entries.findIndex(
        (item) => item.eventId === entry.eventId,
      );

      if (index === -1) {
        state.entries.unshift(entry);
      } else {
        state.entries[index] = {
          ...entry,
          id: state.entries[index].id,
        };
      }
    },

    // Удаление записи паспорта.
    passportEntryRemoved(
      state,
      action: PayloadAction<string>,
    ) {
      state.entries = state.entries.filter(
        (entry) => entry.id !== action.payload,
      );
    },
  },
});

export const {
  passportRestored,
  passportEntrySaved,
  passportEntryRemoved,
} = passportSlice.actions;

// Получение всех записей паспорта.
export const selectPassportEntries = (state: RootState) =>
  state.passport.entries;

// Получение записи определённого мероприятия.
export const selectPassportEntryByEventId = (
  state: RootState,
  eventId: string,
): PassportEntry | undefined =>
  state.passport.entries.find(
    (entry) => entry.eventId === eventId,
  );

// Количество записей паспорта.
export const selectPassportCount = (state: RootState) =>
  state.passport.entries.length;

export const passportReducer = passportSlice.reducer;
