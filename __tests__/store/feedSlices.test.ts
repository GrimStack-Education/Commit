import { fetchArticles } from '../../src/services/articlesApi';
import { fetchEvents } from '../../src/services/eventsApi';
import { loadArticles } from '../../src/store/articlesSlice';
import { tagSelected } from '../../src/store/bookmarksSlice';
import { loadEvents, selectVisibleEvents } from '../../src/store/eventsSlice';
import { makeStore } from '../../src/store';
import { article, event } from '../../test-fixtures/fixtures';

jest.mock('../../src/services/articlesApi');
jest.mock('../../src/services/eventsApi');
const fetchArticlesMock = jest.mocked(fetchArticles);
const fetchEventsMock = jest.mocked(fetchEvents);

beforeEach(() => jest.resetAllMocks());

describe('articlesSlice', () => {
  test('пока идёт запрос — loading, после — succeeded и статьи', async () => {
    fetchArticlesMock.mockResolvedValue([article]);
    const store = makeStore();
    const pending = store.dispatch(loadArticles('ai'));
    expect(store.getState().articles.status).toBe('loading');
    await pending;
    expect(store.getState().articles).toEqual({ items: [article], status: 'succeeded', error: null });
    expect(fetchArticlesMock).toHaveBeenCalledWith('ai');
  });

  test('ошибка сервиса — failed и её текст, старые статьи остаются', async () => {
    fetchArticlesMock.mockResolvedValueOnce([article]).mockRejectedValueOnce(new Error('Нет соединения с сервером'));
    const store = makeStore();
    await store.dispatch(loadArticles(null));
    await store.dispatch(loadArticles(null));
    expect(store.getState().articles).toEqual({ items: [article], status: 'failed', error: 'Нет соединения с сервером' });
  });

  test('отменённый запрос не ставит ошибку', async () => {
    fetchArticlesMock.mockReturnValue(new Promise(() => undefined));
    const store = makeStore();
    const pending = store.dispatch(loadArticles(null));
    pending.abort();
    await pending;
    expect(store.getState().articles.status).toBe('loading');
    expect(store.getState().articles.error).toBeNull();
  });
});

describe('eventsSlice', () => {
  test('загружает события', async () => {
    fetchEventsMock.mockResolvedValue([event]);
    const store = makeStore();
    await store.dispatch(loadEvents());
    expect(store.getState().events).toEqual({ items: [event], status: 'succeeded', error: null });
  });

  test('прошедшие события уходят в конец списка', async () => {
    const past = { ...event, id: 'past', startsAt: '2020-01-01T10:00:00.000Z' };
    const future = { ...event, id: 'future', startsAt: '2100-01-01T10:00:00.000Z' };
    fetchEventsMock.mockResolvedValue([past, future]);
    const store = makeStore();
    await store.dispatch(loadEvents());
    expect(store.getState().events.items).toEqual([future, past]);
  });

  test('selectVisibleEvents фильтрует по выбранному тегу', async () => {
    const aiEvent = { ...event, id: 'e2', tags: ['ai'] };
    fetchEventsMock.mockResolvedValue([event, aiEvent]);
    const store = makeStore();
    await store.dispatch(loadEvents());
    expect(selectVisibleEvents(store.getState())).toEqual([event, aiEvent]);
    store.dispatch(tagSelected('ai'));
    expect(selectVisibleEvents(store.getState())).toEqual([aiEvent]);
  });
});
