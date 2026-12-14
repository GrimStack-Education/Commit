import type { ThemeMode } from '../theme/colors';

// TODO(Бека): сохранение выбранной темы.
export async function loadThemeMode(): Promise<ThemeMode | null> {
  throw new Error('not implemented');
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  throw new Error('not implemented');
}
