
import * as SystemUI from 'expo-system-ui';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';

import { loadThemeMode, saveThemeMode } from '../storage/themeStorage';
import { palette } from './colors';
import type { ThemeColors, ThemeMode } from './colors';

export interface Theme {
  mode: ThemeMode;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Тёмная тема используется по умолчанию.
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const hasUserSelection = useRef(false);

  // Восстановление темы при запуске приложения.
  useEffect(() => {
    let active = true;

    async function restoreTheme() {
      try {
        const savedMode = await loadThemeMode();

        if (active && savedMode && !hasUserSelection.current) {
          setModeState(savedMode);
        }
      } catch (error) {
        console.warn('Не удалось восстановить тему:', error);
      }
    }

    void restoreTheme();

    return () => {
      active = false;
    };
  }, []);

  // Изменение и сохранение темы пользователя.
  const setMode = useCallback((newMode: ThemeMode) => {
    hasUserSelection.current = true;
    setModeState(newMode);

    void saveThemeMode(newMode).catch((error) => {
      console.warn('Не удалось сохранить тему:', error);
    });
  }, []);

  const theme = useMemo<Theme>(
    () => ({
      mode,
      colors: palette[mode],
      setMode,
    }),
    [mode, setMode],
  );

  // Обновление фона системного окна Android.
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.colors.background);
  }, [theme.colors.background]);

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);

  if (!theme) {
    throw new Error('useTheme вызван вне ThemeProvider');
  }

  return theme;
}
