import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TechEvent } from '../types';
import { useTheme } from '../theme/ThemeContext';
import { fontSize, minTouch, radius, spacing } from '../theme/tokens';
import { formatCountdown } from '../utils/countdown';

interface EventTicketProps {
  event: TechEvent;
  going: boolean;
  /** Для тестов и предсказуемости; по умолчанию текущее время. */
  now?: Date;
  onPress: () => void;
  onToggleGoing: () => void;
}

const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const DATE_WIDTH = 84;
const NOTCH = 22;

export function EventTicket({ event, going, now, onPress, onToggleGoing }: EventTicketProps) {
  const { colors } = useTheme();
  const start = new Date(event.startsAt);
  const countdown = formatCountdown(event.startsAt, now ?? new Date());
  const past = countdown === 'прошло';
  const today = countdown === 'сегодня';

  const notch = [
    styles.notch,
    { backgroundColor: colors.background, borderColor: colors.border, left: DATE_WIDTH - NOTCH / 2 },
  ];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={event.title}
      style={[
        styles.ticket,
        { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: colors.shadow },
        past && styles.past,
      ]}
    >
      <View style={[styles.date, { backgroundColor: colors.accentSoft }]}>
        <Text style={[styles.day, { color: colors.accent }]}>{start.getDate()}</Text>
        <Text style={[styles.month, { color: colors.text }]}>{MONTHS[start.getMonth()]}</Text>
      </View>
      <View style={[...notch, styles.notchTop]} />
      <View style={[...notch, styles.notchBottom]} />
      <View style={styles.info}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={3}>
          {event.title}
        </Text>
        <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={2}>
          {event.city} · {event.place}
        </Text>
        <View style={styles.footer}>
          <Text
            style={[
              styles.badge,
              today && [styles.badgeToday, { backgroundColor: colors.accent, color: colors.onAccent }],
              !today && { color: past ? colors.textMuted : colors.accent },
              past && styles.badgePast,
            ]}
          >
            {countdown}
          </Text>
          {past ? null : (
            <Pressable
              onPress={onToggleGoing}
              accessibilityRole="button"
              accessibilityState={{ selected: going }}
              accessibilityLabel={going ? 'Отменить участие' : 'Отметить «Пойду»'}
              style={[
                styles.button,
                going
                  ? { backgroundColor: colors.accentSoft, borderColor: colors.accent }
                  : { backgroundColor: colors.accent, borderColor: colors.accent },
              ]}
            >
              <Text style={[styles.buttonText, { color: going ? colors.accent : colors.onAccent }]}>
                {going ? 'Иду ✓' : 'Пойду'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ticket: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 3,
  },
  past: { opacity: 0.85 },
  date: { width: DATE_WIDTH, alignItems: 'center', justifyContent: 'center', gap: 2 },
  day: { fontSize: fontSize.display, lineHeight: fontSize.display, fontWeight: '800' },
  month: { fontSize: fontSize.caption, fontWeight: '700', textTransform: 'uppercase' },
  notch: { position: 'absolute', width: NOTCH, height: NOTCH, borderRadius: NOTCH / 2, borderWidth: 1 },
  notchTop: { top: -12 },
  notchBottom: { bottom: -12 },
  info: { flex: 1, minWidth: 0, paddingTop: 14, paddingBottom: spacing.md, paddingLeft: 18, paddingRight: spacing.md, gap: spacing.xs },
  title: { fontSize: fontSize.title, lineHeight: 21, fontWeight: '700' },
  meta: { fontSize: fontSize.small },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 2 },
  // Отступ только у плашки «сегодня»: у остальных текст выравнивается по заголовку.
  badge: { fontSize: fontSize.body, fontWeight: '700', paddingVertical: 1 },
  badgeToday: { paddingHorizontal: spacing.sm, borderRadius: radius.pill, overflow: 'hidden' },
  badgePast: { fontWeight: '500' },
  button: {
    minHeight: minTouch,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: fontSize.body, fontWeight: '700' },
});
