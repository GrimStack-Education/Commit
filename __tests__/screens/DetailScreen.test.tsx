import { render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';

import { DetailScreen } from '../../src/screens/DetailScreen';
import { sampleArticles, sampleEvents } from '../../src/screens/feedSampleData';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { BookmarkRef } from '../../src/types';

type DetailProps = ComponentProps<typeof DetailScreen>;

async function renderDetail(params: BookmarkRef) {
  // Приведение через unknown: из навигации экран использует только route.params.
  const props = { navigation: { navigate: jest.fn() }, route: { key: 'Detail', name: 'Detail', params } } as unknown as DetailProps;
  await render(
    <ThemeProvider>
      <DetailScreen {...props} />
    </ThemeProvider>,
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
