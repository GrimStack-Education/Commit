import { fetchArticleText } from '../services/articlesApi';

import {
  loadArticleText,
  saveArticleText,
  removeArticleText,
} from '../storage/articleTextStorage';

import type { Bookmark, PassportEntry } from '../types';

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

import { removePassportPhoto } from '../storage/passportPhotoStorage';

import {
  bookmarksRestored,
  goingRestored,
} from './bookmarksSlice';

import { passportRestored } from './passportSlice';
import type { makeStore } from './index';

type AppStore = ReturnType<typeof makeStore>;

export type PersistedSlice = 'bookmarks' | 'goingEvents' | 'passport';

// Получение ID статей, добавленных в закладки.
function getArticleIds(bookmarks: Bookmark[]): number[] {
  return bookmarks.flatMap((bookmark) =>
    bookmark.kind === 'article'
      ? [bookmark.article.id]
      : [],
  );
}

function getPhotoUris(entries: PassportEntry[]): string[] {
  return entries.flatMap((entry) => entry.photoUri ?? []);
}

// Восстановление данных при запуске приложения.
// Возвращает слайсы, которые прочитать не удалось: их нужно передать в subscribeToPersistence.
export async function restorePersistedState(
  store: AppStore,
): Promise<ReadonlySet<PersistedSlice>> {
  const unreadSlices = new Set<PersistedSlice>();

  const [bookmarks, goingEvents, passport] =
    await Promise.allSettled([
      loadBookmarks(),
      loadGoingEventIds(),
      loadPassport(),
    ]);

  if (bookmarks.status === 'fulfilled') {
    store.dispatch(bookmarksRestored(bookmarks.value));
  } else {
    unreadSlices.add('bookmarks');
    console.warn('Не удалось восстановить закладки:', bookmarks.reason);
  }

  if (goingEvents.status === 'fulfilled') {
    store.dispatch(goingRestored(goingEvents.value));
  } else {
    unreadSlices.add('goingEvents');
    console.warn('Не удалось восстановить отметки:', goingEvents.reason);
  }

  if (passport.status === 'fulfilled') {
    store.dispatch(passportRestored(passport.value));
  } else {
    unreadSlices.add('passport');
    console.warn('Не удалось восстановить паспорт:', passport.reason);
  }

  return unreadSlices;
}

// Автоматическое сохранение при изменении Redux Store.
export function subscribeToPersistence(
  store: AppStore,
  unreadSlices: ReadonlySet<PersistedSlice> = new Set(),
): () => void {
  let previousState = store.getState();
  let pendingWrite = Promise.resolve();

  const articleTasks = new Map<number, Promise<void>>();

  // Фото, на которые ссылается паспорт в хранилище.
  let storedPhotos = getPhotoUris(previousState.passport.entries);

  // Файлы удаляем только после записи паспорта: иначе при её сбое
  // сохранённая запись осталась бы без фото.
  async function writePassport(entries: PassportEntry[]): Promise<void> {
    await savePassport(entries);

    const usedPhotos = getPhotoUris(entries);

    storedPhotos
      .filter((uri) => !usedPhotos.includes(uri))
      .forEach(removePassportPhoto);

    storedPhotos = usedPhotos;
  }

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
      // В памяти не весь список: запись стёрла бы то, что не удалось прочитать.
      if (!unreadSlices.has('bookmarks')) {
        writes.push(() =>
          saveBookmarks(currentState.bookmarks.items),
        );
      }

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

      // Удаляем тексты удалённых закладок. Если закладки не прочитаны,
      // копия может принадлежать сохранённой закладке, поэтому оставляем её.
      for (const articleId of previousIds) {
        if (!currentIds.has(articleId) && !unreadSlices.has('bookmarks')) {
          enqueueArticleTask(articleId, () =>
            removeArticleText(articleId),
          );
        }
      }
    }

    // Проверяем изменение отметок «Пойду».
    if (
      currentState.bookmarks.goingEventIds !==
        previousState.bookmarks.goingEventIds &&
      !unreadSlices.has('goingEvents')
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
        previousState.passport.entries &&
      !unreadSlices.has('passport')
    ) {
      writes.push(() =>
        writePassport(currentState.passport.entries),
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
