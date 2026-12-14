import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import type { FeedTag } from '../types';
import { useTheme } from '../theme/ThemeContext';
import { fontSize, minTouch, radius, spacing } from '../theme/tokens';

/** null — чип «Все». */
export const FEED_TAGS: readonly (FeedTag | null)[] = [null, 'reactnative', 'typescript', 'ai'];

interface TagChipsProps {
  tags?: readonly (FeedTag | null)[];
  selected: FeedTag | null;
  onSelect: (tag: FeedTag | null) => void;
}

export function TagChips({ tags = FEED_TAGS, selected, onSelect }: TagChipsProps) {
  const { colors } = useTheme();

  return (
    <ScrollView
      horizontal
      style={styles.scroll}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="tablist"
    >
      {tags.map((tag) => {
        const isSelected = tag === selected;
        const label = tag === null ? 'Все' : `#${tag}`;
        return (
          <Pressable
            key={label}
            onPress={() => onSelect(tag)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={styles.touch}
          >
            <Text
              style={[
                styles.chip,
                isSelected
                  ? { backgroundColor: colors.accentSoft, borderColor: colors.accent, color: colors.accent }
                  : { borderColor: colors.border, color: colors.textMuted },
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ScrollView по умолчанию растёт и сжимается: без этого чипы делят место с лентой и обрезаются.
  scroll: { flexGrow: 0, flexShrink: 0 },
  row: { paddingHorizontal: spacing.md },
  touch: { minHeight: minTouch, justifyContent: 'center', paddingHorizontal: spacing.xs },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    overflow: 'hidden',
    fontSize: fontSize.small,
    fontWeight: '600',
  },
});
