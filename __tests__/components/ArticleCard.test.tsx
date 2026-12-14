import { fireEvent, render, screen } from '@testing-library/react-native';

import { ArticleCard } from '../../src/components/ArticleCard';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import { article } from '../../test-fixtures/fixtures';

test('карточка показывает заголовок и вызывает колбэк закладки', async () => {
  const onToggleBookmark = jest.fn();
  const onPress = jest.fn();
  await render(
    <ThemeProvider>
      <ArticleCard article={article} bookmarked={false} onPress={onPress} onToggleBookmark={onToggleBookmark} />
    </ThemeProvider>,
  );

  expect(screen.getByText(article.title)).toBeTruthy();
  expect(screen.getByText('#reactnative')).toBeTruthy();
  expect(screen.queryByText('#expo')).toBeNull();

  await fireEvent.press(screen.getByLabelText('Добавить в закладки'));
  expect(onToggleBookmark).toHaveBeenCalledTimes(1);
  expect(onPress).not.toHaveBeenCalled();
});
