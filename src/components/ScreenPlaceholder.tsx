import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeContext';

interface ScreenPlaceholderProps {
  title: string;
  hint: string;
  children?: ReactNode;
}

// Временная заглушка экрана: удалить, когда все экраны будут готовы.
// TODO(Стас): здесь же появятся карточка статьи, билет события, чипы тегов, загрузка и ошибка.
export function ScreenPlaceholder({ title, hint, children }: ScreenPlaceholderProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.hint, { color: colors.textMuted }]}>{hint}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  hint: { fontSize: 15, textAlign: 'center' },
});
