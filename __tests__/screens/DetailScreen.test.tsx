import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, Linking } from 'react-native';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';

import { DetailScreen } from '../../src/screens/DetailScreen';
import { makeStore } from '../../src/store';
import { loadArticles } from '../../src/store/articlesSlice';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { Bookmark, BookmarkRef } from '../../src/types';
import { sampleArticles, sampleEvents } from '../../test-fixtures/feedSample';

type DetailProps = ComponentProps<typeof DetailScreen>;

async function renderDetail(params: BookmarkRef, loaded = true, bookmarks: Bookmark[] = []) {
  // Приведение через unknown: из навигации экран использует только route.params.
  const props = { navigation: { navigate: jest.fn() }, route: { key: 'Detail', name: 'Detail', params } } as unknown as DetailProps;
  // «Деталь» берёт материал из store: кладём туда то, что уже загрузила лента.
  const store = makeStore({
    articles: { items: loaded ? sampleArticles : [], status: 'succeeded', error: null },
    events: { items: loaded ? sampleEvents : [], status: 'succeeded', error: null },
    bookmarks: { items: bookmarks, goingEventIds: [], tag: null },
  });
  await render(
    <Provider store={store}>
      <ThemeProvider>
        <DetailScreen {...props} />
      </ThemeProvider>
    </Provider>,
  );
  return store;
}

jest.mock('../../src/services/articlesApi', () => ({
  ...jest.requireActual('../../src/services/articlesApi'),
  fetchArticleText: jest.fn().mockResolvedValue(
    'Полный тестовый текст статьи',
  ),
}));

test('событие показывает заголовок и кнопки', async () => {
  await renderDetail({ kind: 'event', id: sampleEvents[0].id });

  expect(screen.getByText(sampleEvents[0].title)).toBeTruthy();
  expect(screen.getByText('Пойду')).toBeTruthy();
  expect(screen.getByText('В паспорт')).toBeTruthy();
});

test('событие показывает время начала', async () => {
  const startsAt = new Date(2100, 0, 10, 9, 5).toISOString();
  const event = { ...sampleEvents[0], startsAt };
  await renderDetail({ kind: 'event', id: event.id }, false, [{ kind: 'event', event }]);

  expect(screen.getByText(`09:05 · ${event.city} · ${event.place}`)).toBeTruthy();
});

test('у прошедшего события нет кнопки «Пойду», остаётся «В паспорт»', async () => {
  const past = sampleEvents.find((event) => event.id === 'e4');
  if (!past) throw new Error('в примерах нет прошедшего события e4');
  await renderDetail({ kind: 'event', id: past.id });

  expect(screen.getByText('прошло')).toBeTruthy();
  expect(screen.queryByText('Пойду')).toBeNull();
  expect(screen.getByText('В паспорт')).toBeTruthy();
});

test('статья показывает заголовок и «Открыть оригинал»', async () => {
  await renderDetail({ kind: 'article', id: sampleArticles[0].id });

  expect(screen.getByText(sampleArticles[0].title)).toBeTruthy();
  expect(screen.getByText('Открыть оригинал')).toBeTruthy();
});

test('неизвестный id — «Материал не найден»', async () => {
  await renderDetail({ kind: 'event', id: 'нет-такого' });

  expect(screen.getByText('Материал не найден')).toBeTruthy();
});

test('у события со ссылкой есть «Страница события», она открывает адрес', async () => {
  const withUrl = sampleEvents.find((event) => event.url !== null);
  if (!withUrl?.url) throw new Error('в примерах нет события со ссылкой');
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await renderDetail({ kind: 'event', id: withUrl.id });

  await fireEvent.press(screen.getByText('Страница события'));
  expect(openURL).toHaveBeenCalledWith(withUrl.url);
  openURL.mockRestore();
});

test('у события без ссылки нет «Страница события»', async () => {
  const withoutUrl = sampleEvents.find((event) => event.url === null);
  if (!withoutUrl) throw new Error('в примерах нет события без ссылки');
  await renderDetail({ kind: 'event', id: withoutUrl.id });

  expect(screen.queryByText('Страница события')).toBeNull();
});

test('если ссылку не открыть, показываем сообщение, а не падаем', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('no browser'));
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  await renderDetail({ kind: 'article', id: sampleArticles[0].id });

  await fireEvent.press(screen.getByText('Открыть оригинал'));
  expect(alert).toHaveBeenCalledWith('Не удалось открыть ссылку', expect.any(String));
  openURL.mockRestore();
  alert.mockRestore();
});

test('«Пойду» сохраняется в store', async () => {
  const future = sampleEvents[0];
  const store = await renderDetail({ kind: 'event', id: future.id });

  await fireEvent.press(screen.getByText('Пойду'));
  expect(store.getState().bookmarks.goingEventIds).toEqual([future.id]);
  expect(screen.getByText('Иду ✓')).toBeTruthy();
});

test('статья в закладках открывается без сети из сохранённой копии', async () => {
  const saved = sampleArticles[0];
  await renderDetail({ kind: 'article', id: saved.id }, false, [{ kind: 'article', article: saved }]);

  expect(screen.getByText(saved.title)).toBeTruthy();
  expect(screen.getByText('В закладках')).toBeTruthy();
});

test('снятая без сети закладка не оставляет пустой экран', async () => {
  const article = sampleArticles[0];
  const store = await renderDetail({ kind: 'article', id: article.id }, false, [{ kind: 'article', article }]);

  await fireEvent.press(screen.getByText('В закладках'));

  expect(store.getState().bookmarks.items).toHaveLength(0);
  expect(screen.getByText(article.title)).toBeTruthy();
  expect(screen.getByText('В закладки')).toBeTruthy();
});

test('нажатия в форме паспорта не тратятся на закрытие клавиатуры', async () => {
  await renderDetail({ kind: 'event', id: sampleEvents[0].id });

  expect(screen.getByTestId('detail-scroll').props.keyboardShouldPersistTaps).toBe('handled');
});

test('открытая статья не пропадает, когда лента обновилась без неё', async () => {
  const opened = sampleArticles[0];
  const store = await renderDetail({ kind: 'article', id: opened.id });

  await act(async () => {
    store.dispatch(loadArticles.fulfilled(sampleArticles.slice(1), 'refresh', null));
  });

  expect(screen.queryByText('Материал не найден')).toBeNull();
  expect(screen.getByText(opened.title)).toBeTruthy();
});
