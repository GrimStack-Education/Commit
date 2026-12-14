import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '../theme/ThemeContext';
import { minTouch, radius } from '../theme/tokens';

interface BookmarkButtonProps {
  active: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}

// Единственная анимация приложения: «хлопок» при добавлении в закладки.
export function BookmarkButton({ active, onPress, accessibilityLabel }: BookmarkButtonProps) {
  const { colors } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!active) return;
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.25, duration: 140, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 140, useNativeDriver: true }),
    ]).start();
  }, [active, scale]);

  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: active }}
      style={styles.button}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Text style={[styles.icon, { color: active ? colors.accent : colors.textMuted }]}>
          {active ? '★' : '☆'}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: minTouch,
    height: minTouch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  icon: { fontSize: 24 },
});
