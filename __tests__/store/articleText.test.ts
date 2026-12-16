
import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';

import { fetchArticleText } from '../../src/services/articlesApi';

import {
  loadArticleText,
  saveArticleText,
  removeArticleText,
} from '../../src/storage/articleTextStorage';

import { makeStore } from '../../src/store';
import { readArticleText } from '../../src/store/articleTextThunk';
import { bookmarkToggled } from '../../src/store/bookmarksSlice';
import { subscribeToPersistence } from '../../src/store/persistence';

import type { Bookmark } from '../../src/types';
import { article } from '../../test-fixtures/fixtures';

jest.mock('../../src/services/articlesApi', () => ({
  ...jest.requireActual('../../src/services/articlesApi'),
  fetchArticleText: jest.fn(),
}));

const ARTICLE_TEXT = '# Заголовок\n\nПолный текст статьи.';

const bookmark: Bookmark = {
  kind: 'article',
  article,
};

const mockedFetch = jest.mocked(fetchArticleText);

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();

  mockedFetch.mockReset();
  mockedFetch.mockResolvedValue(ARTICLE_TEXT);
});

describe('Локальное хранение текстов статей', () => {
  test('сохраняет и удаляет тексты независимо друг от друга', async () => {
    expect(await loadArticleText(101)).toBeNull();

    await saveArticleText(101, ARTICLE_TEXT);
    await saveArticleText(102, 'Текст другой статьи');

    expect(await loadArticleText(101)).toBe(ARTICLE_TEXT);
    expect(await loadArticleText(102)).toBe(
      'Текст другой статьи',
    );

    await removeArticleText(101);

    expect(await loadArticleText(101)).toBeNull();
    expect(await loadArticleText(102)).toBe(
      'Текст другой статьи',
    );
  });
});

describe('Чтение полного текста статьи', () => {
  test('читает локальную копию без обращения к API', async () => {
    await saveArticleText(article.id, ARTICLE_TEXT);

    mockedFetch.mockRejectedValue(
      new Error('Нет подключения к интернету'),
    );

    const store = makeStore();

    const result = await store
      .dispatch(readArticleText(article.id))
      .unwrap();

    expect(result).toEqual({
      text: ARTICLE_TEXT,
      fromCache: true,
    });

    expect(mockedFetch).not.toHaveBeenCalled();
  });

  test('загружает текст из API при отсутствии локальной копии', async () => {
    const store = makeStore();

    const result = await store
      .dispatch(readArticleText(article.id))
      .unwrap();

    expect(result).toEqual({
      text: ARTICLE_TEXT,
      fromCache: false,
    });

    expect(mockedFetch).toHaveBeenCalledWith(article.id);
  });

  test('обрабатывает отсутствие интернета и локальной копии', async () => {
    mockedFetch.mockRejectedValue(
      new Error('Нет подключения к интернету'),
    );

    const store = makeStore();

    await expect(
      store.dispatch(readArticleText(article.id)).unwrap(),
    ).rejects.toMatchObject({
      message: 'Нет подключения к интернету',
    });
  });

  test('не принимает пустой текст статьи', async () => {
    mockedFetch.mockResolvedValue('   ');

    const store = makeStore();

    await expect(
      store.dispatch(readArticleText(article.id)).unwrap(),
    ).rejects.toMatchObject({
      message: 'Текст статьи недоступен.',
    });
  });
});

describe('Докачка копии при чтении', () => {
  const withBookmark = () =>
    makeStore({
      bookmarks: { items: [bookmark], goingEventIds: [], tag: null },
    });

  test('сохраняет копию, если статья в закладках, а при добавлении она не скачалась', async () => {
    mockedFetch.mockRejectedValueOnce(new Error('слабая сеть'));

    const warning = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);

    const store = makeStore();
    const unsubscribe = subscribeToPersistence(store);

    try {
      store.dispatch(bookmarkToggled(bookmark));

      await waitFor(() => {
        expect(warning).toHaveBeenCalled();
      });

      await store.dispatch(readArticleText(article.id)).unwrap();

      expect(await loadArticleText(article.id)).toBe(ARTICLE_TEXT);
    } finally {
      unsubscribe();
      warning.mockRestore();
    }
  });

  test('не сохраняет копию статьи без закладки', async () => {
    await makeStore().dispatch(readArticleText(article.id)).unwrap();

    expect(await loadArticleText(article.id)).toBeNull();
  });

  test('не сохраняет копию, если закладку убрали во время загрузки', async () => {
    let resolveFetch!: (text: string) => void;

    mockedFetch.mockReturnValueOnce(
      new Promise<string>((resolve) => {
        resolveFetch = resolve;
      }),
    );

    const store = withBookmark();
    const request = store.dispatch(readArticleText(article.id));

    await waitFor(() => {
      expect(mockedFetch).toHaveBeenCalled();
    });

    store.dispatch(bookmarkToggled(bookmark));
    resolveFetch(ARTICLE_TEXT);
    await request.unwrap();

    expect(await loadArticleText(article.id)).toBeNull();
  });

  test('показывает текст, даже если копию сохранить не удалось', async () => {
    jest
      .mocked(AsyncStorage.setItem)
      .mockRejectedValueOnce(new Error('нет места'));

    const warning = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);

    const result = await withBookmark()
      .dispatch(readArticleText(article.id))
      .unwrap();

    expect(result.text).toBe(ARTICLE_TEXT);
    expect(warning).toHaveBeenCalled();
    warning.mockRestore();
  });
});

describe('Синхронизация офлайн-копий и закладок', () => {
  test('удаляет сохранённый текст при удалении закладки', async () => {
    const store = makeStore();
    const unsubscribe = subscribeToPersistence(store);

    try {
      store.dispatch(bookmarkToggled(bookmark));

      await waitFor(async () => {
        expect(await loadArticleText(article.id)).toBe(
          ARTICLE_TEXT,
        );
      });

      store.dispatch(bookmarkToggled(bookmark));

      await waitFor(async () => {
        expect(await loadArticleText(article.id)).toBeNull();
      });

      expect(store.getState().bookmarks.items).toEqual([]);
    } finally {
      unsubscribe();
    }
  });

  test('не сохраняет текст после удаления закладки во время загрузки', async () => {
    let resolveFetch!: (text: string) => void;

    const pendingFetch = new Promise<string>((resolve) => {
      resolveFetch = resolve;
    });

    mockedFetch.mockReturnValueOnce(pendingFetch);

    const store = makeStore();
    const unsubscribe = subscribeToPersistence(store);

    try {
      store.dispatch(bookmarkToggled(bookmark));

      await waitFor(() => {
        expect(mockedFetch).toHaveBeenCalledWith(article.id);
      });

      // Удаляем закладку до завершения сетевого запроса.
      store.dispatch(bookmarkToggled(bookmark));

      resolveFetch(ARTICLE_TEXT);

      await waitFor(() => {
        expect(AsyncStorage.removeItem).toHaveBeenCalledWith(
          `@commit/article-text:${article.id}`,
        );
      });

      expect(await loadArticleText(article.id)).toBeNull();
      expect(store.getState().bookmarks.items).toEqual([]);
    } finally {
      unsubscribe();
    }
  });

  test('сохраняет закладку даже при недоступности API', async () => {
    mockedFetch.mockRejectedValue(
      new Error('Нет подключения к интернету'),
    );

    const warning = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);

    const store = makeStore();
    const unsubscribe = subscribeToPersistence(store);

    try {
      store.dispatch(bookmarkToggled(bookmark));

      await waitFor(() => {
        expect(warning).toHaveBeenCalled();
      });

      await waitFor(async () => {
        const saved = await AsyncStorage.getItem(
          '@commit/bookmarks',
        );

        expect(JSON.parse(saved ?? '[]')).toEqual([bookmark]);
      });

      expect(store.getState().bookmarks.items).toEqual([
        bookmark,
      ]);

      expect(await loadArticleText(article.id)).toBeNull();
    } finally {
      unsubscribe();
      warning.mockRestore();
    }
  });
});
