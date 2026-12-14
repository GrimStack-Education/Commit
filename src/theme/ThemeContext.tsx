import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { palette } from './colors';
import type { ThemeColors, ThemeMode } from './colors';

export interface Theme {
  mode: ThemeMode;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Тёмная тема основная.
  // TODO(Бека): восстанавливать и сохранять выбор темы через src/storage.
  const [mode, setMode] = useState<ThemeMode>('dark');
  const theme = useMemo<Theme>(() => ({ mode, colors: palette[mode], setMode }), [mode]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme вызван вне ThemeProvider');
  }
  return theme;
}
