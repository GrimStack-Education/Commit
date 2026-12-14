import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeContext';
import { fontSize, minTouch, radius, spacing } from '../theme/tokens';
import { stateStyles } from './EmptyState';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.root} accessibilityRole="alert">
      <View style={[styles.icon, { backgroundColor: colors.dangerSoft }]}>
        <Text style={[styles.iconText, { color: colors.danger }]}>!</Text>
      </View>
      <Text style={[styles.title, { color: colors.text }]}>Не удалось загрузить</Text>
      <Text style={[styles.hint, { color: colors.textMuted }]}>{message}</Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        style={[styles.button, { backgroundColor: colors.accent }]}
      >
        <Text style={[styles.buttonText, { color: colors.onAccent }]}>Повторить</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  ...stateStyles,
  button: {
    minHeight: minTouch,
    paddingHorizontal: spacing.xl,
    marginTop: 6,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: fontSize.body, fontWeight: '700' },
});
