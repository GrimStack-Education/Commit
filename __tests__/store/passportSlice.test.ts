
import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';

import { makeStore } from '../../src/store';

import {
  passportEntrySaved,
  passportEntryRemoved,
  passportRestored,
  selectPassportEntries,
  selectPassportEntryByEventId,
  selectPassportCount,
} from '../../src/store/passportSlice';

import {
  restorePersistedState,
  subscribeToPersistence,
} from '../../src/store/persistence';

import { loadPassport } from '../../src/storage/passportStorage';

import type { PassportEntry } from '../../src/types';

const firstEntry: PassportEntry = {
  id: 'passport-1',
  eventId: 'event-1',
  eventTitle: 'React Native Meetup',
  date: '2026-12-15T12:00:00.000Z',
  note: 'Изучили мобильную разработку.',
  photoUri: null,
};

const secondEntry: PassportEntry = {
  id: 'passport-2',
  eventId: 'event-2',
  eventTitle: 'Python Meetup',
  date: '2026-12-16T12:00:00.000Z',
  note: 'Интересный доклад о Python.',
  photoUri: 'file:///passport-photos/photo.jpg',
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe('Управление паспортом митапов', () => {
  test('возвращает пустой паспорт при первом запуске', () => {
    const store = makeStore();

    expect(selectPassportEntries(store.getState())).toEqual([]);
    expect(selectPassportCount(store.getState())).toBe(0);
  });

  test('добавляет новую запись паспорта', () => {
    const store = makeStore();

    store.dispatch(passportEntrySaved(firstEntry));

    expect(selectPassportEntries(store.getState())).toEqual([
      firstEntry,
    ]);

    expect(selectPassportCount(store.getState())).toBe(1);

    expect(
      selectPassportEntryByEventId(
        store.getState(),
        firstEntry.eventId,
      ),
    ).toEqual(firstEntry);
  });

  test('обновляет существующую запись без дублирования', () => {
    const store = makeStore();

    store.dispatch(passportEntrySaved(firstEntry));

    const updatedEntry: PassportEntry = {
      ...firstEntry,
      id: 'new-id',
      note: 'Обновлённая заметка.',
      photoUri: 'file:///passport-photos/new-photo.jpg',
    };

    store.dispatch(passportEntrySaved(updatedEntry));

    expect(selectPassportCount(store.getState())).toBe(1);

    expect(selectPassportEntries(store.getState())).toEqual([
      {
        ...updatedEntry,
        id: firstEntry.id,
      },
    ]);
  });

  test('отображает новые записи в начале списка', () => {
    const store = makeStore();

    store.dispatch(passportEntrySaved(firstEntry));
    store.dispatch(passportEntrySaved(secondEntry));

    expect(selectPassportEntries(store.getState())).toEqual([
      secondEntry,
      firstEntry,
    ]);

    expect(selectPassportCount(store.getState())).toBe(2);
  });

  test('удаляет только выбранную запись', () => {
    const store = makeStore();

    store.dispatch(passportEntrySaved(firstEntry));
    store.dispatch(passportEntrySaved(secondEntry));

    store.dispatch(passportEntryRemoved(firstEntry.id));

    expect(selectPassportEntries(store.getState())).toEqual([
      secondEntry,
    ]);

    expect(selectPassportCount(store.getState())).toBe(1);

    expect(
      selectPassportEntryByEventId(
        store.getState(),
        firstEntry.eventId,
      ),
    ).toBeUndefined();
  });

  test('восстанавливает сохранённые записи паспорта', () => {
    const store = makeStore();

    store.dispatch(
      passportRestored([firstEntry, secondEntry]),
    );

    expect(selectPassportEntries(store.getState())).toEqual([
      firstEntry,
      secondEntry,
    ]);

    expect(selectPassportCount(store.getState())).toBe(2);
  });
});

describe('Постоянное хранение паспорта', () => {
  test('сохраняет, восстанавливает и удаляет записи через AsyncStorage', async () => {
    const store = makeStore();
    const unsubscribe = subscribeToPersistence(store);

    try {
      store.dispatch(passportEntrySaved(secondEntry));

      await waitFor(async () => {
        expect(await loadPassport()).toEqual([secondEntry]);
      });

      // Имитируем повторный запуск приложения.
      const restoredStore = makeStore();

      await restorePersistedState(restoredStore);

      expect(
        selectPassportEntries(restoredStore.getState()),
      ).toEqual([secondEntry]);

      expect(
        selectPassportEntryByEventId(
          restoredStore.getState(),
          secondEntry.eventId,
        )?.photoUri,
      ).toBe(secondEntry.photoUri);

      // Проверяем постоянное удаление записи.
      store.dispatch(passportEntryRemoved(secondEntry.id));

      await waitFor(async () => {
        expect(await loadPassport()).toEqual([]);
      });

      const emptyStore = makeStore();

      await restorePersistedState(emptyStore);

      expect(
        selectPassportEntries(emptyStore.getState()),
      ).toEqual([]);
    } finally {
      unsubscribe();
    }
  });
});
