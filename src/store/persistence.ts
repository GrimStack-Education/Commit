import { fetchArticleText } from '../services/articlesApi';

import {
  loadArticleText,
  saveArticleText,
  removeArticleText,
} from '../storage/articleTextStorage';

import type { Bookmark } from '../types';

import {
  loadBookmarks,
  saveBookmarks,
  loadGoingEventIds,
  saveGoingEventIds,
} from '../storage/bookmarksStorage';

import {
  loadPassport,
  savePassport,
} from '../storage/passportStorage';

import {
  bookmarksRestored,
  goingRestored,
} from './bookmarksSlice';

import { passportRestored } from './passportSlice';
import type { makeStore } from './index';

type AppStore = ReturnType<typeof makeStore>;

// Получение ID статей, добавленных в закладки.
function getArticleIds(bookmarks: Bookmark[]): number[] {
  return bookmarks.flatMap((bookmark) =>
    bookmark.kind === 'article'
      ? [bookmark.article.id]
      : [],
  );
}

// Восстановление данных при запуске приложения.
export async function restorePersistedState(
  store: AppStore,
): Promise<void> {
  const [bookmarks, goingEvents, passport] =
    await Promise.allSettled([
      loadBookmarks(),
      loadGoingEventIds(),
      loadPassport(),
    ]);

  if (bookmarks.status === 'fulfilled') {
    store.dispatch(bookmarksRestored(bookmarks.value));
  } else {
    console.warn('Не удалось восстановить закладки:', bookmarks.reason);
  }

  if (goingEvents.status === 'fulfilled') {
    store.dispatch(goingRestored(goingEvents.value));
  } else {
    console.warn('Не удалось восстановить отметки:', goingEvents.reason);
  }

  if (passport.status === 'fulfilled') {
    store.dispatch(passportRestored(passport.value));
  } else {
    console.warn('Не удалось восстановить паспорт:', passport.reason);
  }
}

// Автоматическое сохранение при изменении Redux Store.
export function subscribeToPersistence(
  store: AppStore,
): () => void {
  let previousState = store.getState();
  let pendingWrite = Promise.resolve();

  const articleTasks = new Map<number, Promise<void>>();

  // Последовательное выполнение операций для одной статьи.
  function enqueueArticleTask(
    articleId: number,
    operation: () => Promise<void>,
  ): void {
    const previousTask =
      articleTasks.get(articleId) ?? Promise.resolve();

    const task = previousTask
      .then(operation)
      .catch((error) => {
        console.warn(
          `Ошибка офлайн-хранения статьи ${articleId}:`,
          error,
        );
      });

    articleTasks.set(articleId, task);

    void task.then(() => {
      if (articleTasks.get(articleId) === task) {
        articleTasks.delete(articleId);
      }
    });
  }

  // Загрузка полного текста статьи.
  function downloadArticle(articleId: number): void {
    enqueueArticleTask(articleId, async () => {
      const isBookmarked = () =>
        getArticleIds(
          store.getState().bookmarks.items,
        ).includes(articleId);

      if (!isBookmarked()) {
        return;
      }

      const cached = await loadArticleText(articleId);

      if (cached !== null) {
        return;
      }

      const text = await fetchArticleText(articleId);

      if (typeof text !== 'string' || !text.trim()) {
        throw new Error('Получен пустой текст статьи.');
      }

      // Проверяем, не удалил ли пользователь закладку.
      if (isBookmarked()) {
        await saveArticleText(articleId, text);
      }
    });
  }

  // Проверяем ранее сохранённые закладки при запуске.
  for (const articleId of getArticleIds(previousState.bookmarks.items)) {
    downloadArticle(articleId);
  }

  return store.subscribe(() => {
    const currentState = store.getState();
    const writes: (() => Promise<void>)[] = [];

    // Проверяем изменение закладок.
    if (
      currentState.bookmarks.items !==
      previousState.bookmarks.items
    ) {
      writes.push(() =>
        saveBookmarks(currentState.bookmarks.items),
      );

      const previousIds = new Set(
        getArticleIds(previousState.bookmarks.items),
      );

      const currentIds = new Set(
        getArticleIds(currentState.bookmarks.items),
      );

      // Загружаем тексты новых закладок.
      for (const articleId of currentIds) {
        if (!previousIds.has(articleId)) {
          downloadArticle(articleId);
        }
      }

      // Удаляем тексты удалённых закладок.
      for (const articleId of previousIds) {
        if (!currentIds.has(articleId)) {
          enqueueArticleTask(articleId, () =>
            removeArticleText(articleId),
          );
        }
      }
    }

    // Проверяем изменение отметок «Пойду».
    if (
      currentState.bookmarks.goingEventIds !==
      previousState.bookmarks.goingEventIds
    ) {
      writes.push(() =>
        saveGoingEventIds(
          currentState.bookmarks.goingEventIds,
        ),
      );
    }

    // Проверяем изменение паспорта митапов.
    if (
      currentState.passport.entries !==
      previousState.passport.entries
    ) {
      writes.push(() =>
        savePassport(currentState.passport.entries),
      );
    }

    previousState = currentState;

    if (writes.length === 0) {
      return;
    }

    // Последовательная запись защищает от гонки сохранений.
    pendingWrite = pendingWrite.then(async () => {
      const results = await Promise.allSettled(
        writes.map((write) => write()),
      );

      for (const result of results) {
        if (result.status === 'rejected') {
          console.warn(
            'Не удалось сохранить данные:',
            result.reason,
          );
        }
      }
    });
  });
}
