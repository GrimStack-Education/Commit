import { render, screen } from '@testing-library/react-native';

import { ScreenPlaceholder } from '../src/components/ScreenPlaceholder';
import { ThemeProvider } from '../src/theme/ThemeContext';

// Проверяет, что тестовое окружение настроено. Тесты функций пишут их авторы.
test('заглушка экрана показывает заголовок внутри темы', async () => {
  await render(
    <ThemeProvider>
      <ScreenPlaceholder title="Лента" hint="подсказка" />
    </ThemeProvider>,
  );

  expect(screen.getByText('Лента')).toBeTruthy();
});
