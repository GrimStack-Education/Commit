import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';

import { BookmarksScreen } from '../../src/screens/BookmarksScreen';
import { makeStore } from '../../src/store';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { Bookmark } from '../../src/types';
import { article, event } from '../../test-fixtures/fixtures';

type BookmarksProps = ComponentProps<typeof BookmarksScreen>;

async function renderBookmarks(items: Bookmark[]) {
  const navigate = jest.fn();
  // Сеть не нужна: экран читает только копии из закладок.
  const store = makeStore({ bookmarks: { items, goingEventIds: [], tag: null } });
  const props = { navigation: { navigate }, route: { key: 'Bookmarks', name: 'Bookmarks' } } as unknown as BookmarksProps;
  await render(
    <Provider store={store}>
      <ThemeProvider>
        <BookmarksScreen {...props} />
      </ThemeProvider>
    </Provider>,
  );
  return { navigate, store };
}

test('без закладок — пустое состояние с подсказкой', async () => {
  await renderBookmarks([]);

  expect(screen.getByText('Закладок пока нет')).toBeTruthy();
});

test('показывает сохранённые статью и событие', async () => {
  await renderBookmarks([
    { kind: 'article', article },
    { kind: 'event', event },
  ]);

  expect(screen.getByText(article.title)).toBeTruthy();
  expect(screen.getByText(event.title)).toBeTruthy();
});

test('нажатие открывает «Деталь» по kind и id', async () => {
  const { navigate } = await renderBookmarks([{ kind: 'article', article }]);

  await fireEvent.press(screen.getByLabelText(article.title));

  expect(navigate).toHaveBeenCalledWith('Detail', { kind: 'article', id: article.id });
});

test('снятая закладка исчезает из списка', async () => {
  const { store } = await renderBookmarks([{ kind: 'article', article }]);

  await fireEvent.press(screen.getByLabelText('Убрать из закладок'));

  expect(store.getState().bookmarks.items).toEqual([]);
  expect(screen.getByText('Закладок пока нет')).toBeTruthy();
});
