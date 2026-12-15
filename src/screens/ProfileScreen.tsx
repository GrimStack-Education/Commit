
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { EmptyState } from '../components/EmptyState';
import { PassportForm } from '../components/PassportForm';

import {
  useAppDispatch,
  useAppSelector,
} from '../store/hooks';

import {
  passportEntrySaved,
  passportEntryRemoved,
  selectPassportEntries,
} from '../store/passportSlice';

import { useTheme } from '../theme/ThemeContext';
import type { PassportEntry } from '../types';

export function ProfileScreen() {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();

  const entries = useAppSelector(selectPassportEntries);

  const [editingEntry, setEditingEntry] =
    useState<PassportEntry | null>(null);

  // Подтверждение удаления записи.
  function handleRemove(entry: PassportEntry) {
    Alert.alert(
      'Удалить запись?',
      `Запись «${entry.eventTitle}» будет удалена из паспорта.`,
      [
        {
          text: 'Отмена',
          style: 'cancel',
        },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => {
            dispatch(passportEntryRemoved(entry.id));
          },
        },
      ],
    );
  }

  // Форматирование даты мероприятия.
  function formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  // Карточка записи паспорта.
  function renderEntry({ item }: { item: PassportEntry }) {
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text
            style={[
              styles.date,
              { color: colors.accent },
            ]}
          >
            {formatDate(item.date)}
          </Text>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Редактировать запись"
              onPress={() => setEditingEntry(item)}
              hitSlop={8}
              style={styles.iconButton}
            >
              <Ionicons
                name="create-outline"
                size={21}
                color={colors.textMuted}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Удалить запись"
              onPress={() => handleRemove(item)}
              hitSlop={8}
              style={styles.iconButton}
            >
              <Ionicons
                name="trash-outline"
                size={21}
                color={colors.danger}
              />
            </Pressable>
          </View>
        </View>

        <Text
          style={[
            styles.eventTitle,
            { color: colors.text },
          ]}
        >
          {item.eventTitle}
        </Text>

        {item.photoUri ? (
          <Image
            source={{ uri: item.photoUri }}
            style={styles.photo}
            resizeMode="cover"
            accessibilityLabel={
              `Фотография мероприятия ${item.eventTitle}`
            }
          />
        ) : null}

        {item.note ? (
          <Text
            style={[
              styles.note,
              { color: colors.text },
            ]}
          >
            {item.note}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: colors.background },
      ]}
    >
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={renderEntry}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                { color: colors.text },
              ]}
            >
              Паспорт митапов
            </Text>

            <Text style={{ color: colors.textMuted }}>
              История твоих мероприятий
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Паспорт пока пуст"
            hint="Откройте мероприятие и нажмите «В паспорт», чтобы сохранить фотографию или заметку."
          />
        }
      />

      {editingEntry ? (
        <PassportForm
          key={editingEntry.id}
          eventId={editingEntry.eventId}
          eventTitle={editingEntry.eventTitle}
          eventDate={editingEntry.date}
          entry={editingEntry}
          onSave={(entry) => {
            dispatch(passportEntrySaved(entry));
          }}
          onClose={() => setEditingEntry(null)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  header: {
    gap: 6,
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  date: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    padding: 4,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  photo: {
    width: '100%',
    height: 210,
    borderRadius: 12,
  },
  note: {
    fontSize: 15,
    lineHeight: 22,
  },
});
