
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from '../theme/colors';

const THEME_KEY = '@commit/theme';

// Загрузка сохранённой темы.
export async function loadThemeMode(): Promise<ThemeMode | null> {
  const stored = await AsyncStorage.getItem(THEME_KEY);

  if (stored === 'light' || stored === 'dark') {
    return stored;
  }

  return null;
}

// Сохранение выбранной темы.
export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(THEME_KEY, mode);
}
