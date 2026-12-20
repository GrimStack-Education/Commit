import { useState } from 'react';
import { PassportForm } from '../components/PassportForm';
import {
  passportEntrySaved,
  selectPassportEntryByEventId,
} from '../store/passportSlice';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArticleContent } from '../components/ArticleContent';

import { EmptyState } from '../components/EmptyState';
import { bookmarkToggled, goingToggled, selectBookmark, selectIsGoing } from '../store/bookmarksSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useTheme } from '../theme/ThemeContext';
import { fontSize, minTouch, monoFont, radius, spacing } from '../theme/tokens';
import type { RootStackParamList } from '../types';
import { formatCountdown } from '../utils/countdown';

type DetailScreenProps = NativeStackScreenProps<RootStackParamList, 'Detail'>;

// Ссылку открывает браузер телефона; если его нет или адрес битый, объясняем, а не падаем.
function openLink(url: string) {
  Linking.openURL(url).catch(() => {
    Alert.alert('Не удалось открыть ссылку', 'Проверьте, что на телефоне есть браузер, и попробуйте ещё раз.');
  });
}

const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

// Время по часам телефона, как и дата рядом.
function formatTime(startsAt: string): string {
  const date = new Date(startsAt);
  return [date.getHours(), date.getMinutes()].map((part) => String(part).padStart(2, '0')).join(':');
}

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
  const dispatch = useAppDispatch();
  const [passportOpen, setPassportOpen] = useState(false);

  const passportEntry = useAppSelector((state) =>
    params.kind === 'event'
      ? selectPassportEntryByEventId(state, params.id)
      : undefined,
  );
  const saved = useAppSelector((state) => selectBookmark(state, params));
  const going = useAppSelector((state) => params.kind === 'event' && selectIsGoing(state, params.id));
  const bookmarked = saved !== undefined;

  // Сначала то, что загрузила лента; без сети — копия из закладки.
  const currentArticle = useAppSelector((state) =>
    params.kind === 'article' ? state.articles.items.find((item) => item.id === params.id) : undefined,
  ) ?? (saved?.kind === 'article' ? saved.article : undefined);
  const currentEvent = useAppSelector((state) =>
    params.kind === 'event' ? state.events.items.find((item) => item.id === params.id) : undefined,
  ) ?? (saved?.kind === 'event' ? saved.event : undefined);
  // Копия на момент открытия: лента могла обновиться без этого материала, а закладку могли снять без сети.
  const [opened] = useState({ article: currentArticle, event: currentEvent });
  const article = currentArticle ?? opened.article;
  const event = currentEvent ?? opened.event;

  const countdown = event ? formatCountdown(event.startsAt, new Date()) : null;
  const eventUrl = event?.url ?? null;
  const content = { paddingBottom: spacing.xl + insets.bottom };

  if (!article && !event) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <EmptyState title="Материал не найден" />
      </View>
    );
  }

  return (
    // Форма паспорта вложена в этот список: без handled первое нажатие в ней только прячет клавиатуру.
    <ScrollView
      testID="detail-scroll"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={content}
    >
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
              <ActionButton label="Открыть оригинал" filled onPress={() => openLink(article.url)} />
              <ActionButton
                label={bookmarked ? 'В закладках' : 'В закладки'}
                selected={bookmarked}
                onPress={() => dispatch(bookmarkToggled({ kind: 'article', article }))}
              />
            </View>
            <ArticleContent
              key={article.id}
              articleId={article.id}
            />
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
            {formatTime(event.startsAt)} · {event.city} · {event.place}
          </Text>
          <Text style={[styles.text, { color: colors.text }]}>{event.description}</Text>
          <View style={styles.actions}>
            {/* Как в билете ленты: на прошедшее событие «Пойду» не предлагаем. */}
            {countdown === 'прошло' ? null : (
              <ActionButton label={going ? 'Иду ✓' : 'Пойду'} filled={!going} selected={going} onPress={() => dispatch(goingToggled(event.id))} />
            )}
            {eventUrl ? <ActionButton label="Страница события" onPress={() => openLink(eventUrl)} /> : null}
            <ActionButton
              label={passportEntry ? 'В паспорте ✓' : 'В паспорт'}
              selected={Boolean(passportEntry)}
              onPress={() => setPassportOpen(true)}
            />
          </View>

          {passportOpen && (
            <PassportForm
              key={event.id}
              eventId={event.id}
              eventTitle={event.title}
              eventDate={event.startsAt}
              entry={passportEntry}
              onSave={(entry) => {
                dispatch(passportEntrySaved(entry));
              }}
              onClose={() => setPassportOpen(false)}
            />
          )}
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
