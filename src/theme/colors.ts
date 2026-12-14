export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  onAccent: string;
  danger: string;
}

// TODO(Стас): уточнить палитру при вёрстке экранов.
export const palette: Record<ThemeMode, ThemeColors> = {
  dark: {
    background: '#0F1216',
    surface: '#181D23',
    text: '#F2F5F7',
    textMuted: '#9AA6B2',
    border: '#2A323B',
    accent: '#2DD4BF',
    onAccent: '#06251F',
    danger: '#F87171',
  },
  light: {
    background: '#F7F9FA',
    surface: '#FFFFFF',
    text: '#12171C',
    textMuted: '#56626E',
    border: '#DDE3E8',
    accent: '#0F766E',
    onAccent: '#FFFFFF',
    danger: '#B91C1C',
  },
};
