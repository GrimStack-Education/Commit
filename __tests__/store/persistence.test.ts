import { fetchArticleText } from '../../src/services/articlesApi';
import { loadArticleText } from '../../src/storage/articleTextStorage';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';

import {
  loadBookmarks,
  saveBookmarks,
  loadGoingEventIds,
  saveGoingEventIds,
} from '../../src/storage/bookmarksStorage';

import {
  loadPassport,
  savePassport,
} from '../../src/storage/passportStorage';

import {
  loadThemeMode,
  saveThemeMode,
} from '../../src/storage/themeStorage';

import { makeStore } from '../../src/store';

import {
  bookmarkToggled,
  goingToggled,
} from '../../src/store/bookmarksSlice';

import { passportRestored } from '../../src/store/passportSlice';

import {
  restorePersistedState,
  subscribeToPersistence,
} from '../../src/store/persistence';

import type {
  Bookmark,
  PassportEntry,
} from '../../src/types';

import { article } from '../../test-fixtures/fixtures';

const bookmark: Bookmark = {
  kind: 'article',
  article,
};

const passportEntry: PassportEntry = {
  id: 'passport-1',
  eventId: 'event-1',
  eventTitle: 'React Native Meetup',
  date: '2026-12-15T12:00:00.000Z',
  note: 'Интересное мероприятие',
  photoUri: null,
};

jest.mock('../../src/services/articlesApi', () => ({
  ...jest.requireActual('../../src/services/articlesApi'),
  fetchArticleText: jest.fn(),
}));

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  jest.mocked(fetchArticleText).mockResolvedValue(
    'Тестовый полный текст статьи',
  );
});

describe('Локальное хранение данных', () => {
  test('возвращает пустые данные при первом запуске', async () => {
    expect(await loadBookmarks()).toEqual([]);
    expect(await loadGoingEventIds()).toEqual([]);
    expect(await loadPassport()).toEqual([]);
    expect(await loadThemeMode()).toBeNull();
  });

  test('сохраняет и восстанавливает закладки', async () => {
    await saveBookmarks([bookmark]);

    expect(await loadBookmarks()).toEqual([bookmark]);

    await saveBookmarks([]);

    expect(await loadBookmarks()).toEqual([]);
  });

  test('сохраняет отметки «Пойду»', async () => {
    await saveGoingEventIds(['event-1', 'event-2']);

    expect(await loadGoingEventIds()).toEqual([
      'event-1',
      'event-2',
    ]);
  });

  test('сохраняет записи паспорта митапов', async () => {
    await savePassport([passportEntry]);

    expect(await loadPassport()).toEqual([passportEntry]);
  });

  test('сохраняет выбранную тему', async () => {
    await saveThemeMode('light');
    expect(await loadThemeMode()).toBe('light');

    await saveThemeMode('dark');
    expect(await loadThemeMode()).toBe('dark');

    await AsyncStorage.setItem('@commit/theme', 'invalid');
    expect(await loadThemeMode()).toBeNull();
  });

  test('обрабатывает повреждённые данные', async () => {
    await AsyncStorage.setItem('@commit/bookmarks', 'invalid');
    await AsyncStorage.setItem('@commit/going-events', '{}');
    await AsyncStorage.setItem('@commit/passport', 'invalid');

    expect(await loadBookmarks()).toEqual([]);
    expect(await loadGoingEventIds()).toEqual([]);
    expect(await loadPassport()).toEqual([]);
  });
});

describe('Синхронизация Redux и AsyncStorage', () => {
  test('восстанавливает сохранённое состояние Redux', async () => {
    await saveBookmarks([bookmark]);
    await saveGoingEventIds(['event-1']);
    await savePassport([passportEntry]);

    const store = makeStore();

    await restorePersistedState(store);

    const state = store.getState();

    expect(state.bookmarks.items).toEqual([bookmark]);
    expect(state.bookmarks.goingEventIds).toEqual(['event-1']);
    expect(state.passport.entries).toEqual([passportEntry]);
  });

  test('автоматически сохраняет изменения Redux', async () => {
    const store = makeStore();
    const unsubscribe = subscribeToPersistence(store);

    try {
      store.dispatch(bookmarkToggled(bookmark));
      store.dispatch(goingToggled('event-1'));
      store.dispatch(passportRestored([passportEntry]));

      await waitFor(async () => {
        expect(await loadBookmarks()).toEqual([bookmark]);
        expect(await loadGoingEventIds()).toEqual(['event-1']);
        expect(await loadPassport()).toEqual([passportEntry]);
        expect(await loadArticleText(article.id)).toBe(
          'Тестовый полный текст статьи',
        );
      });
    } finally {
      unsubscribe();
    }
  });

  test('сохраняет последнее состояние при быстрых изменениях', async () => {
    const store = makeStore();
    const unsubscribe = subscribeToPersistence(store);

    try {
      store.dispatch(bookmarkToggled(bookmark));
      store.dispatch(bookmarkToggled(bookmark));

      await waitFor(() => {
        const calls = jest
          .mocked(AsyncStorage.setItem)
          .mock.calls.filter(
            ([key]) => key === '@commit/bookmarks',
          );

        expect(calls).toHaveLength(2);

        expect(calls[calls.length - 1]).toEqual([
          '@commit/bookmarks',
          '[]',
        ]);

        expect(AsyncStorage.removeItem).toHaveBeenCalledWith(
          `@commit/article-text:${article.id}`,
        );
      });

      expect(await loadArticleText(article.id)).toBeNull();
      expect(await loadBookmarks()).toEqual([]);
    } finally {
      unsubscribe();
    }
  });
});
