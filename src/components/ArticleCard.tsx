import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Article } from '../types';
import { useTheme } from '../theme/ThemeContext';
import { fontSize, monoFont, radius, spacing } from '../theme/tokens';
import { BookmarkButton } from './BookmarkButton';

interface ArticleCardProps {
  article: Article;
  bookmarked: boolean;
  onPress: () => void;
  onToggleBookmark: () => void;
}

const MAX_TAGS = 3;

export function ArticleCard({ article, bookmarked, onPress, onToggleBookmark }: ArticleCardProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={article.title}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: colors.shadow },
      ]}
    >
      {article.coverImage ? (
        <Image
          source={{ uri: article.coverImage }}
          style={[styles.cover, { backgroundColor: colors.border }]}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <View style={[styles.placeholder, { backgroundColor: colors.accentSoft }]}>
          <Text style={[styles.placeholderText, { color: colors.accent }]}>{'</>'}</Text>
        </View>
      )}
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={3}>
        {article.title}
      </Text>
      <Text style={[styles.meta, { color: colors.textMuted }]}>
        {article.author} · {article.readingTimeMinutes} мин
      </Text>
      <View style={styles.footer}>
        <View style={styles.tags}>
          {article.tags.slice(0, MAX_TAGS).map((tag) => (
            <Text key={tag} style={[styles.tag, { color: colors.textMuted }]}>
              #{tag}
            </Text>
          ))}
        </View>
        <BookmarkButton
          active={bookmarked}
          onPress={onToggleBookmark}
          accessibilityLabel={bookmarked ? 'Убрать из закладок' : 'Добавить в закладки'}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 3,
  },
  cover: { width: '100%', aspectRatio: 16 / 9 },
  placeholder: { height: 84, alignItems: 'center', justifyContent: 'center' },
  placeholderText: { fontFamily: monoFont, fontSize: 28, fontWeight: '800' },
  title: {
    fontSize: fontSize.headline,
    lineHeight: 23,
    fontWeight: '700',
    marginTop: spacing.md,
    marginHorizontal: spacing.lg,
  },
  meta: { fontSize: fontSize.small, marginTop: 6, marginHorizontal: spacing.lg },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
    paddingLeft: spacing.lg,
    paddingRight: 6,
  },
  tags: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: spacing.xs },
  tag: { fontFamily: monoFont, fontSize: fontSize.caption },
});
