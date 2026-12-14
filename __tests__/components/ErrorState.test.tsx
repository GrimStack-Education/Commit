import { fireEvent, render, screen } from '@testing-library/react-native';

import { ErrorState } from '../../src/components/ErrorState';
import { ThemeProvider } from '../../src/theme/ThemeContext';

test('кнопка «Повторить» вызывает onRetry', async () => {
  const onRetry = jest.fn();
  await render(
    <ThemeProvider>
      <ErrorState message="Нет соединения" onRetry={onRetry} />
    </ThemeProvider>,
  );

  expect(screen.getByText('Нет соединения')).toBeTruthy();
  await fireEvent.press(screen.getByText('Повторить'));
  expect(onRetry).toHaveBeenCalledTimes(1);
});
