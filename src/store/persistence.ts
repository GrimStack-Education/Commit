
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
