import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';

import { FeedScreen } from '../../src/screens/FeedScreen';
import { sampleArticles, sampleEvents } from '../../src/screens/feedSampleData';
import { bookmarksReducer } from '../../src/store/bookmarksSlice';
import { filtersReducer } from '../../src/store/filtersSlice';
import { ThemeProvider } from '../../src/theme/ThemeContext';

type FeedProps = ComponentProps<typeof FeedScreen>;

async function renderFeed() {
  const navigate = jest.fn();
  const store = configureStore({ reducer: { bookmarks: bookmarksReducer, filters: filtersReducer } });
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
  return { navigate };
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
