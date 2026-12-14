import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '../components/EmptyState';
import { useTheme } from '../theme/ThemeContext';
import { fontSize, minTouch, monoFont, radius, spacing } from '../theme/tokens';
import type { RootStackParamList } from '../types';
import { formatCountdown } from '../utils/countdown';
import { sampleArticles, sampleEvents } from './feedSampleData';

type DetailScreenProps = NativeStackScreenProps<RootStackParamList, 'Detail'>;

const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  filled?: boolean;
  selected?: boolean;
}

function ActionButton({ label, onPress, filled = false, selected }: ActionButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={selected === undefined ? undefined : { selected }}
      style={[
        styles.button,
        { borderColor: colors.accent, backgroundColor: filled ? colors.accent : selected ? colors.accentSoft : 'transparent' },
      ]}
    >
      <Text style={[styles.buttonText, { color: filled ? colors.onAccent : colors.accent }]}>{label}</Text>
    </Pressable>
  );
}

export function DetailScreen({ route }: DetailScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const params = route.params;
  // TODO(Алиар): bookmarksSlice / A4; «Пойду» тоже уйдёт в store.
  const [bookmarked, setBookmarked] = useState(false);
  const [going, setGoing] = useState(false);

  // TODO(Алиар): брать материал из store.
  const article = params.kind === 'article' ? sampleArticles.find((item) => item.id === params.id) : undefined;
  const event = params.kind === 'event' ? sampleEvents.find((item) => item.id === params.id) : undefined;

  const countdown = event ? formatCountdown(event.startsAt, new Date()) : null;
  const content = { paddingBottom: spacing.xl + insets.bottom };

  if (!article && !event) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <EmptyState title="Материал не найден" />
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={content}>
      {article ? (
        <>
          {article.coverImage ? (
            <Image
              source={{ uri: article.coverImage }}
              style={[styles.hero, { backgroundColor: colors.border }]}
              accessibilityIgnoresInvertColors
            />
          ) : (
            <View style={[styles.hero, styles.heroPlaceholder, { backgroundColor: colors.accentSoft }]}>
              <Text style={[styles.heroText, { color: colors.accent }]}>{'</>'}</Text>
            </View>
          )}
          <View style={styles.body}>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {article.author} · {article.readingTimeMinutes} мин
            </Text>
            <Text style={[styles.title, { color: colors.text }]}>{article.title}</Text>
            <View style={styles.tags}>
              {article.tags.map((tag) => (
                <Text key={tag} style={[styles.tag, { color: colors.textMuted }]}>
                  #{tag}
                </Text>
              ))}
            </View>
            <Text style={[styles.text, { color: colors.text }]}>{article.description}</Text>
            <View style={styles.actions}>
              <ActionButton label="Открыть оригинал" filled onPress={() => void Linking.openURL(article.url)} />
              <ActionButton
                label={bookmarked ? 'В закладках' : 'В закладки'}
                selected={bookmarked}
                onPress={() => setBookmarked((value) => !value)}
              />
            </View>
          </View>
        </>
      ) : null}
      {event ? (
        <View style={styles.body}>
          <View style={styles.eventHead}>
            <View style={[styles.date, { backgroundColor: colors.accentSoft }]}>
              <Text style={[styles.day, { color: colors.accent }]}>{new Date(event.startsAt).getDate()}</Text>
              <Text style={[styles.month, { color: colors.text }]}>{MONTHS[new Date(event.startsAt).getMonth()]}</Text>
            </View>
            <Text style={[styles.countdown, { color: countdown === 'прошло' ? colors.textMuted : colors.accent }]}>{countdown}</Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{event.title}</Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {event.city} · {event.place}
          </Text>
          <Text style={[styles.text, { color: colors.text }]}>{event.description}</Text>
          <View style={styles.actions}>
            {/* Как в билете ленты: на прошедшее событие «Пойду» не предлагаем. */}
            {countdown === 'прошло' ? null : (
              <ActionButton label={going ? 'Иду ✓' : 'Пойду'} filled={!going} selected={going} onPress={() => setGoing((value) => !value)} />
            )}
            {/* TODO(Бека): форма паспорта B3. */}
            <ActionButton label="В паспорт" onPress={() => undefined} />
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: { width: '100%', aspectRatio: 16 / 9 },
  heroPlaceholder: { aspectRatio: undefined, height: 120, alignItems: 'center', justifyContent: 'center' },
  heroText: { fontFamily: monoFont, fontSize: 32, fontWeight: '800' },
  body: { padding: spacing.lg + 4, gap: spacing.md },
  meta: { fontSize: fontSize.small },
  title: { fontSize: 24, lineHeight: 29, fontWeight: '700' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: spacing.xs },
  tag: { fontFamily: monoFont, fontSize: fontSize.caption },
  text: { fontSize: 16, lineHeight: 25 },
  // На узком экране кнопки встают друг под друга, а не ломают подпись на две строки.
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: spacing.sm },
  button: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 160,
    minHeight: minTouch,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  buttonText: { fontSize: fontSize.body, fontWeight: '700', textAlign: 'center' },
  eventHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  date: { width: 84, paddingVertical: spacing.md, borderRadius: radius.lg, alignItems: 'center', gap: 2 },
  day: { fontSize: fontSize.display, lineHeight: fontSize.display, fontWeight: '800' },
  month: { fontSize: fontSize.caption, fontWeight: '700', textTransform: 'uppercase' },
  countdown: { fontSize: fontSize.title, fontWeight: '700' },
});
