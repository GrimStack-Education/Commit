import { render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { ArticleContent } from '../../src/components/ArticleContent';
import { makeStore } from '../../src/store';
import { ThemeProvider } from '../../src/theme/ThemeContext';

jest.mock('../../src/services/articlesApi', () => ({
  ...jest.requireActual('../../src/services/articlesApi'),
  fetchArticleText: jest.fn().mockResolvedValue(
    '## Установка\n\n![схема](https://dev.to/a.png)\n\nСм. **важную** [документацию](https://expo.dev).',
  ),
}));

test('показывает текст статьи без разметки markdown', async () => {
  await render(
    <Provider store={makeStore()}>
      <ThemeProvider>
        <ArticleContent articleId={1} />
      </ThemeProvider>
    </Provider>,
  );

  expect(await screen.findByText(/Установка/)).toHaveTextContent('Установка См. важную документацию.', { exact: true });
});
