import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, screen } from '@testing-library/react-native';

import App from '../../App';

const mockNavigatorModes = jest.fn<void, [string]>();

// Навигатор не нужен: проверяем, когда он появляется и в какой теме.
jest.mock('../../src/navigation/RootNavigator', () => {
  const { createElement } = require('react');
  const { Text } = require('react-native');
  const { useTheme } = require('../../src/theme/ThemeContext');

  return {
    RootNavigator: () => {
      const { mode } = useTheme();
      mockNavigatorModes(mode);
      return createElement(Text, null, 'навигатор');
    },
  };
});

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const originalGetItem = jest.mocked(AsyncStorage.getItem).getMockImplementation()!;

// Чтение темы завершается только по команде теста, остальные ключи читаются сразу.
function holdThemeRead() {
  let resolve!: (value: string) => void;
  let reject!: (error: Error) => void;

  const pending = new Promise<string>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });

  jest.mocked(AsyncStorage.getItem).mockImplementation((key, callback) =>
    key === '@commit/theme' ? pending : originalGetItem(key, callback),
  );

  return { resolve, reject };
}

beforeEach(() => {
  jest.clearAllMocks();
});

afterEach(() => {
  jest.mocked(AsyncStorage.getItem).mockImplementation(originalGetItem);
});

test('не показывает навигатор, пока тема не восстановлена', async () => {
  const theme = holdThemeRead();

  await render(<App />);
  await act(flush);

  expect(screen.queryByText('навигатор')).toBeNull();

  await act(async () => {
    theme.resolve('light');
    await flush();
  });

  expect(screen.getByText('навигатор')).toBeTruthy();
  expect(mockNavigatorModes.mock.calls.every(([mode]) => mode === 'light')).toBe(true);
});

test('сбой чтения темы не оставляет приложение на загрузке', async () => {
  const warning = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  const theme = holdThemeRead();

  await render(<App />);
  await act(async () => {
    theme.reject(new Error('диск недоступен'));
    await flush();
  });

  expect(screen.getByText('навигатор')).toBeTruthy();
  warning.mockRestore();
});
