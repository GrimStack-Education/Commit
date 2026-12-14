import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, Linking } from 'react-native';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';

import { DetailScreen } from '../../src/screens/DetailScreen';
import { makeStore } from '../../src/store';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { BookmarkRef } from '../../src/types';
import { sampleArticles, sampleEvents } from '../../test-fixtures/feedSample';

type DetailProps = ComponentProps<typeof DetailScreen>;

async function renderDetail(params: BookmarkRef) {
  // Приведение через unknown: из навигации экран использует только route.params.
  const props = { navigation: { navigate: jest.fn() }, route: { key: 'Detail', name: 'Detail', params } } as unknown as DetailProps;
  // «Деталь» берёт материал из store: кладём туда то, что уже загрузила лента.
  const store = makeStore({
    articles: { items: sampleArticles, status: 'succeeded', error: null },
    events: { items: sampleEvents, status: 'succeeded', error: null },
  });
  await render(
    <Provider store={store}>
      <ThemeProvider>
        <DetailScreen {...props} />
      </ThemeProvider>
    </Provider>,
  );
}

test('событие показывает заголовок и кнопки', async () => {
  await renderDetail({ kind: 'event', id: sampleEvents[0].id });

  expect(screen.getByText(sampleEvents[0].title)).toBeTruthy();
  expect(screen.getByText('Пойду')).toBeTruthy();
  expect(screen.getByText('В паспорт')).toBeTruthy();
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
