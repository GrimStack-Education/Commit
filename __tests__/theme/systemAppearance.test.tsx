import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { Appearance } from 'react-native';

import appConfig from '../../app.json';
import { ThemeProvider, useTheme } from '../../src/theme/ThemeContext';

beforeEach(async () => {
  await AsyncStorage.clear();
});

// При "dark" или "light" в конфиге системные окна не переключить из приложения.
test('конфиг не фиксирует тему системных окон', () => {
  expect(appConfig.expo.userInterfaceStyle).toBe('automatic');
});

test('системные окна получают тему приложения: сохранённую и выбранную', async () => {
  await AsyncStorage.setItem('@commit/theme', 'light');
  const setColorScheme = jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => undefined);

  const { result } = await renderHook(() => useTheme(), { wrapper: ThemeProvider });

  // Значение по умолчанию до чтения хранилища в систему не уходит.
  await waitFor(() => {
    expect(setColorScheme.mock.calls).toEqual([['light']]);
  });

  await act(async () => {
    result.current.setMode('dark');
  });

  expect(setColorScheme).toHaveBeenLastCalledWith('dark');
  setColorScheme.mockRestore();
});
