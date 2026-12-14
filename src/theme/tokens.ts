import { Platform } from 'react-native';

// Размеры варианта B (docs/design.md). Цвета здесь не живут: они в colors.ts.
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 48 } as const;

export const radius = { sm: 6, md: 12, lg: 22, pill: 999 } as const;

export const fontSize = { caption: 12, small: 13, body: 14, title: 17, headline: 18, display: 38 } as const;

/** Минимальная цель нажатия (pt). */
export const minTouch = 44;

export const monoFont = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
