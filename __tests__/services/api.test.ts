import { fetchArticleById, fetchArticles, fetchArticleText } from '../../src/services/articlesApi';
import { fetchEventById, fetchEvents } from '../../src/services/eventsApi';
import { event } from '../../test-fixtures/fixtures';

const fetchMock = jest.fn();
globalThis.fetch = fetchMock;

const ok = (body: unknown) => ({ ok: true, status: 200, text: async () => JSON.stringify(body) });
// Поля так, как их отдаёт Dev.to (проверено 14.12.2026).
const devToBase = {
  id: 7,
  title: 'Hooks',
  description: 'Про хуки',
  cover_image: null,
  user: { name: 'Ann' },
  published_at: '2026-12-10T09:00:00Z',
  reading_time_minutes: 4,
  url: 'https://dev.to/ann/hooks',
};
const mapped = {
  id: 7,
  title: 'Hooks',
  description: 'Про хуки',
  coverImage: null,
  tags: ['react', 'ai'],
  author: 'Ann',
  publishedAt: '2026-12-10T09:00:00Z',
  readingTimeMinutes: 4,
  url: 'https://dev.to/ann/hooks',
};

beforeEach(() => {
  fetchMock.mockReset();
  process.env.EXPO_PUBLIC_EVENTS_API_URL = 'https://x.mockapi.io/api/v1';
});

describe('articlesApi', () => {
  test('список: tag_list-массив приводится к Article, тег уходит в запрос', async () => {
    fetchMock.mockResolvedValue(ok([{ ...devToBase, tag_list: ['react', 'ai'] }]));
    await expect(fetchArticles('ai')).resolves.toEqual([mapped]);
    expect(fetchMock.mock.calls[0][0]).toBe('https://dev.to/api/articles?per_page=20&tag=ai');
  });

  test('без тега запрос идёт без параметра tag', async () => {
    fetchMock.mockResolvedValue(ok([]));
    await fetchArticles(null);
    expect(fetchMock.mock.calls[0][0]).toBe('https://dev.to/api/articles?per_page=20');
  });

  test('одна статья: теги берутся из массива tags, а не из строки tag_list', async () => {
    fetchMock.mockResolvedValue(ok({ ...devToBase, tags: ['react', 'ai'], tag_list: 'react, ai' }));
    await expect(fetchArticleById(7)).resolves.toEqual(mapped);
  });

  test('текст для офлайна — body_markdown', async () => {
    fetchMock.mockResolvedValue(ok({ ...devToBase, tags: [], body_markdown: '# Hi' }));
    await expect(fetchArticleText(7)).resolves.toBe('# Hi');
  });
});

describe('eventsApi', () => {
  test('берёт события с MockAPI', async () => {
    fetchMock.mockResolvedValue(ok([event]));
    await expect(fetchEvents()).resolves.toEqual([event]);
    expect(fetchMock.mock.calls[0][0]).toBe('https://x.mockapi.io/api/v1/events');
  });

  test('одно событие по id', async () => {
    fetchMock.mockResolvedValue(ok(event));
    await expect(fetchEventById('e1')).resolves.toEqual(event);
    expect(fetchMock.mock.calls[0][0]).toBe('https://x.mockapi.io/api/v1/events/e1');
  });

  test('пустой адрес MockAPI — понятная ошибка без запроса', async () => {
    process.env.EXPO_PUBLIC_EVENTS_API_URL = '';
    await expect(fetchEvents()).rejects.toThrow('Не задан адрес MockAPI');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('ошибки сети', () => {
    test('ответ не 2xx — ошибка с кодом', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503, text: async () => '' });
    await expect(fetchEvents()).rejects.toThrow('Сервер ответил ошибкой 503');
  });

  test('нет сети — понятное сообщение', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(fetchArticles(null)).rejects.toThrow('Нет соединения с сервером');
  });

  test('нет ответа 10 секунд — запрос прерывается по таймауту', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(
      (_url: string, init: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) =>
          init.signal.addEventListener('abort', () => reject(new Error('Aborted'))),
        ),
    );
    const pending = expect(fetchEvents()).rejects.toThrow('Сервер не ответил за 10 секунд');
    await jest.advanceTimersByTimeAsync(10_000);
    await pending;
    jest.useRealTimers();
  });

  test('ответ начался, но тело зависло — тоже таймаут', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(async (_url: string, init: { signal: AbortSignal }) => ({
      ok: true,
      status: 200,
      text: () =>
        new Promise((_resolve, reject) =>
          init.signal.addEventListener('abort', () => reject(new Error('Aborted'))),
        ),
    }));
    const pending = expect(fetchEvents()).rejects.toThrow('Сервер не ответил за 10 секунд');
    await jest.advanceTimersByTimeAsync(10_000);
    await pending;
    jest.useRealTimers();
  });

  test('вместо JSON пришло другое — понятное сообщение', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, text: async () => '<html>' });
    await expect(fetchEvents()).rejects.toThrow('Сервер прислал непонятный ответ');
  });
});
