import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';

import { FeedScreen } from '../../src/screens/FeedScreen';
import { fetchArticles } from '../../src/services/articlesApi';
import { fetchEvents } from '../../src/services/eventsApi';
import { makeStore } from '../../src/store';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import { sampleArticles, sampleEvents } from '../../test-fixtures/feedSample';

jest.mock('../../src/services/articlesApi');
jest.mock('../../src/services/eventsApi');
const fetchArticlesMock = jest.mocked(fetchArticles);
const fetchEventsMock = jest.mocked(fetchEvents);

beforeEach(() => {
  jest.resetAllMocks();
  // Как Dev.to: тег фильтрует на сервере.
  fetchArticlesMock.mockImplementation(async (tag) => sampleArticles.filter((a) => tag === null || a.tags.includes(tag)));
  fetchEventsMock.mockResolvedValue(sampleEvents);
});

type FeedProps = ComponentProps<typeof FeedScreen>;

async function renderFeed() {
  const navigate = jest.fn();
  const store = makeStore();
  // Навигацию мокаем минимальным объектом: приведение через unknown, полный тип CompositeScreenProps избыточен.
  const props = {
    navigation: { navigate },
    route: { key: 'Feed', name: 'Feed' },
  } as unknown as FeedProps;
  await render(
    <Provider store={store}>
      <ThemeProvider>
        <FeedScreen {...props} />
      </ThemeProvider>
    </Provider>,
  );
  return { navigate, store };
}

const withoutAi = sampleArticles.find((a) => !a.tags.includes('ai'));
const withAi = sampleArticles.find((a) => a.tags.includes('ai'));

test('после загрузки виден заголовок статьи', async () => {
  await renderFeed();

  expect(await screen.findByText(sampleArticles[0].title)).toBeTruthy();
});

test('чип #ai скрывает статью без тега ai', async () => {
  await renderFeed();
  expect(await screen.findByText(withoutAi!.title)).toBeTruthy();

  await fireEvent.press(screen.getAllByText('#ai')[0]);

  expect(screen.queryByText(withoutAi!.title)).toBeNull();
  expect(screen.getByText(withAi!.title)).toBeTruthy();
});

test('переключатель показывает события', async () => {
  const { navigate } = await renderFeed();
  await screen.findByText(sampleArticles[0].title);

  await fireEvent.press(screen.getByText('События'));

  expect(screen.getByText(sampleEvents[0].title)).toBeTruthy();
  expect(screen.queryByText(sampleArticles[0].title)).toBeNull();

  await fireEvent.press(screen.getByText(sampleEvents[0].title));
  expect(navigate).toHaveBeenCalledWith('Detail', { kind: 'event', id: sampleEvents[0].id });
});

test('ошибка сети — текст ошибки и «Повторить» загружает заново', async () => {
  fetchArticlesMock.mockRejectedValueOnce(new Error('Нет соединения с сервером'));
  await renderFeed();

  expect(await screen.findByText('Нет соединения с сервером')).toBeTruthy();
  await fireEvent.press(screen.getByText('Повторить'));

  expect(await screen.findByText(sampleArticles[0].title)).toBeTruthy();
});

test('закладка из ленты попадает в store с копией статьи', async () => {
  const { store } = await renderFeed();
  await screen.findByText(sampleArticles[0].title);

  await fireEvent.press(screen.getAllByLabelText('Добавить в закладки')[0]);

  expect(store.getState().bookmarks.items).toEqual([{ kind: 'article', article: sampleArticles[0] }]);
  expect(screen.getAllByLabelText('Убрать из закладок')).toHaveLength(1);
});

test('смена тега без сети — ошибка, а не статьи прошлого тега', async () => {
  await renderFeed();
  expect(await screen.findByText(withoutAi!.title)).toBeTruthy();
  fetchArticlesMock.mockRejectedValueOnce(new Error('Нет соединения с сервером'));

  await fireEvent.press(screen.getAllByText('#ai')[0]);

  expect(await screen.findByText('Нет соединения с сервером')).toBeTruthy();
  expect(screen.queryByText(withoutAi!.title)).toBeNull();
});

test('пока лента грузится, виден ActivityIndicator', async () => {
  fetchArticlesMock.mockReturnValue(new Promise(() => {}));
  await renderFeed();

  expect(screen.getByTestId('loading-indicator')).toBeTruthy();
});

test('поздний ответ на «Повторить» не перезаписывает статьи нового тега', async () => {
  let finishRetry: (articles: typeof sampleArticles) => void = () => undefined;
  fetchArticlesMock
    .mockRejectedValueOnce(new Error('Нет соединения с сервером'))
    .mockReturnValueOnce(new Promise((resolve) => { finishRetry = resolve; }));
  const { store } = await renderFeed();

  await fireEvent.press(await screen.findByText('Повторить'));
  await fireEvent.press(screen.getAllByText('#ai')[0]);
  expect(await screen.findByText(withAi!.title)).toBeTruthy();
  await act(async () => finishRetry([withoutAi!]));

  expect(store.getState().articles.status).toBe('succeeded');
  expect(screen.queryByText(withoutAi!.title)).toBeNull();
  expect(screen.getByText(withAi!.title)).toBeTruthy();
});

test('поздний сбой первой загрузки событий не прячет уже обновлённый список', async () => {
  let failFirst: (error: Error) => void = () => undefined;
  fetchEventsMock.mockReturnValueOnce(new Promise((_resolve, reject) => { failFirst = reject; }));
  await renderFeed();
  await fireEvent.press(screen.getByText('События'));

  // Первый запрос ещё висит, пользователь тянет список вниз.
  await act(async () => screen.getByTestId('feed-list').props.refreshControl.props.onRefresh());
  expect(screen.getByText(sampleEvents[0].title)).toBeTruthy();
  await act(async () => failFirst(new Error('Сервер не ответил за 10 секунд')));

  expect(screen.queryByText('Сервер не ответил за 10 секунд')).toBeNull();
  expect(screen.getByText(sampleEvents[0].title)).toBeTruthy();
});
