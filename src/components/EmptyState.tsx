import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeContext';
import { fontSize, spacing } from '../theme/tokens';

interface EmptyStateProps {
  title: string;
  hint?: string;
}

// Растягивается на весь ListEmptyComponent: flexGrow при contentContainerStyle={{ flexGrow: 1 }} у списка.
export function EmptyState({ title, hint }: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.root}>
      <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
        <Text style={[styles.iconText, { color: colors.accent }]}>☆</Text>
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {hint ? <Text style={[styles.hint, { color: colors.textMuted }]}>{hint}</Text> : null}
    </View>
  );
}

export const stateStyles = {
  root: {
    flexGrow: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: 28,
    gap: 10,
  },
  icon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 34 },
  title: { fontSize: fontSize.title, fontWeight: '700', textAlign: 'center' },
  hint: { fontSize: fontSize.body, textAlign: 'center', maxWidth: 250 },
} as const;

const styles = StyleSheet.create(stateStyles);
