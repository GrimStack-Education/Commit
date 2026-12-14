import { makeStore } from '../../src/store';
import {
  bookmarkToggled,
  bookmarksRestored,
  goingRestored,
  goingToggled,
  selectIsBookmarked,
  selectIsGoing,
  tagSelected,
} from '../../src/store/bookmarksSlice';
import type { Bookmark } from '../../src/types';
import { article, event } from '../../test-fixtures/fixtures';

const articleMark: Bookmark = { kind: 'article', article };
const eventMark: Bookmark = { kind: 'event', event };

describe('bookmarksSlice: закладки', () => {
  test('добавляет закладку с копией материала', () => {
    const store = makeStore();
    store.dispatch(bookmarkToggled(articleMark));
    expect(store.getState().bookmarks.items).toEqual([articleMark]);
    expect(selectIsBookmarked(store.getState(), { kind: 'article', id: article.id })).toBe(true);
  });

  test('повторное нажатие убирает закладку', () => {
    const store = makeStore();
    store.dispatch(bookmarkToggled(articleMark));
    store.dispatch(bookmarkToggled(articleMark));
    expect(store.getState().bookmarks.items).toEqual([]);
  });

  test('статья и событие с одинаковым id — разные закладки', () => {
    const store = makeStore();
    const sameId: Bookmark = { kind: 'event', event: { ...event, id: String(article.id) } };
    store.dispatch(bookmarkToggled(articleMark));
    store.dispatch(bookmarkToggled(sameId));
    expect(store.getState().bookmarks.items).toHaveLength(2);
    expect(selectIsBookmarked(store.getState(), { kind: 'event', id: event.id })).toBe(false);
  });

  test('новая закладка встаёт первой', () => {
    const store = makeStore();
    store.dispatch(bookmarkToggled(articleMark));
    store.dispatch(bookmarkToggled(eventMark));
    expect(store.getState().bookmarks.items).toEqual([eventMark, articleMark]);
  });

  test('восстановление из хранилища заменяет список', () => {
    const store = makeStore();
    store.dispatch(bookmarksRestored([eventMark]));
    expect(store.getState().bookmarks.items).toEqual([eventMark]);
  });
});

describe('bookmarksSlice: «Пойду»', () => {
  test('отмечает и снимает отметку', () => {
    const store = makeStore();
    store.dispatch(goingToggled('e1'));
    expect(selectIsGoing(store.getState(), 'e1')).toBe(true);
    store.dispatch(goingToggled('e1'));
    expect(selectIsGoing(store.getState(), 'e1')).toBe(false);
  });

  test('восстановление из хранилища', () => {
    const store = makeStore();
    store.dispatch(goingRestored(['e1', 'e2']));
    expect(store.getState().bookmarks.goingEventIds).toEqual(['e1', 'e2']);
  });
});

describe('bookmarksSlice: фильтр по тегу', () => {
  test('по умолчанию без фильтра', () => {
    expect(makeStore().getState().bookmarks.tag).toBeNull();
  });

  test('выбирает тег и сбрасывает его', () => {
    const store = makeStore();
    store.dispatch(tagSelected('ai'));
    expect(store.getState().bookmarks.tag).toBe('ai');
    store.dispatch(tagSelected(null));
    expect(store.getState().bookmarks.tag).toBeNull();
  });
});
