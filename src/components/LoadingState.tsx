import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeContext';
import { radius, spacing } from '../theme/tokens';

const CARDS = 3;

// ActivityIndicator прямо назван в ТЗ; скелетоны под ним держат форму будущих карточек.
export function LoadingState() {
  const { colors } = useTheme();
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.45, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  const block = [{ backgroundColor: colors.border }, styles.block];

  return (
    <View style={styles.root} accessibilityLabel="Загрузка" accessibilityState={{ busy: true }}>
      <ActivityIndicator testID="loading-indicator" size="large" color={colors.accent} />
      {Array.from({ length: CARDS }, (_, index) => (
        <Animated.View
          key={index}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, opacity }]}
        >
          <View style={[...block, styles.cover]} />
          <View style={styles.body}>
            <View style={[...block, { height: 18 }]} />
            <View style={[...block, { height: 18, width: '70%' }]} />
            <View style={[...block, { height: 12, width: '40%' }]} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: spacing.lg },
  card: { borderRadius: radius.lg, borderWidth: 1, overflow: 'hidden' },
  block: { borderRadius: 6 },
  cover: { height: 150, borderRadius: 0 },
  body: { padding: spacing.lg, gap: spacing.sm },
});
