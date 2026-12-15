
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeContext';
import type { PassportEntry } from '../types';

import {
  pickPassportPhoto,
} from '../utils/passportPhotoPicker';

import type {
  PhotoSource,
} from '../utils/passportPhotoPicker';

import {
  savePassportPhoto,
  removePassportPhoto,
} from '../storage/passportPhotoStorage';

interface PassportFormProps {
  eventId: string;
  eventTitle: string;
  eventDate: string;
  entry?: PassportEntry;
  onSave: (entry: PassportEntry) => void;
  onClose: () => void;
}

export function PassportForm({
  eventId,
  eventTitle,
  eventDate,
  entry,
  onSave,
  onClose,
}: PassportFormProps) {
  const { colors } = useTheme();

  const [note, setNote] = useState(entry?.note ?? '');
  const [photoUri, setPhotoUri] = useState<string | null>(
    entry?.photoUri ?? null,
  );

  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  // Блокируем повторные действия во время операции.
  function startOperation(): boolean {
    if (busyRef.current) {
      return false;
    }

    busyRef.current = true;
    setBusy(true);

    return true;
  }

  function finishOperation() {
    busyRef.current = false;
    setBusy(false);
  }

  function handleClose() {
    if (!busyRef.current) {
      onClose();
    }
  }

  // Выбор фотографии через камеру или галерею.
  async function handlePickPhoto(source: PhotoSource) {
    if (!startOperation()) {
      return;
    }

    try {
      const result = await pickPassportPhoto(source);

      if (result.status === 'success') {
        setPhotoUri(result.uri);
        return;
      }

      if (result.status === 'cancelled') {
        return;
      }

      if (result.status === 'denied') {
        const resource =
          source === 'camera' ? 'камере' : 'галерее';

        Alert.alert(
          'Доступ запрещён',
          `Разрешите доступ к ${resource}, чтобы добавить фотографию.`,
          result.canAskAgain
            ? [{ text: 'Понятно' }]
            : [
                { text: 'Отмена', style: 'cancel' },
                {
                  text: 'Настройки',
                  onPress: () => {
                    void Linking.openSettings().catch(() => {
                      Alert.alert(
                        'Не удалось открыть настройки',
                      );
                    });
                  },
                },
              ],
        );

        return;
      }

      Alert.alert('Ошибка', result.message);
    } catch {
      Alert.alert(
        'Ошибка',
        'Не удалось получить фотографию.',
      );
    } finally {
      finishOperation();
    }
  }

  // Сохранение записи паспорта.
  async function handleSave() {
    const trimmedNote = note.trim();

    if (!trimmedNote && !photoUri) {
      Alert.alert(
        'Пустая запись',
        'Добавьте заметку или фотографию.',
      );

      return;
    }

    if (!startOperation()) {
      return;
    }

    let copiedPhoto: string | null = null;

    try {
      let savedPhotoUri = photoUri;

      // Копируем только новую фотографию.
      if (photoUri && photoUri !== entry?.photoUri) {
        copiedPhoto = await savePassportPhoto(photoUri);
        savedPhotoUri = copiedPhoto;
      }

      const passportEntry: PassportEntry = {
        id: entry?.id ?? `passport-${eventId}`,
        eventId,
        eventTitle,
        date: entry?.date ?? eventDate,
        note: trimmedNote,
        photoUri: savedPhotoUri,
      };

      onSave(passportEntry);
    } catch (error) {
      if (copiedPhoto) {
        removePassportPhoto(copiedPhoto);
      }

      console.warn(
        'Не удалось сохранить запись паспорта:',
        error,
      );

      Alert.alert(
        'Ошибка сохранения',
        'Не удалось сохранить запись. Попробуйте ещё раз.',
      );

      finishOperation();
      return;
    }

    finishOperation();
    onClose();
  }

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={handleClose}
    >
      <SafeAreaView
        style={[
          styles.root,
          { backgroundColor: colors.background },
        ]}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                { color: colors.text },
              ]}
            >
              {entry ? 'Редактировать запись' : 'В паспорт'}
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Закрыть форму"
              disabled={busy}
              onPress={handleClose}
              hitSlop={12}
            >
              <Ionicons
                name="close"
                size={26}
                color={colors.textMuted}
              />
            </Pressable>
          </View>

          <View style={styles.section}>
            <Text style={{ color: colors.textMuted }}>
              Мероприятие
            </Text>

            <Text
              style={[
                styles.eventTitle,
                { color: colors.text },
              ]}
            >
              {eventTitle}
            </Text>
          </View>

          {photoUri ? (
            <View style={styles.photoContainer}>
              <Image
                source={{ uri: photoUri }}
                style={styles.photo}
                resizeMode="cover"
                accessibilityLabel="Фотография митапа"
              />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Убрать фотографию"
                disabled={busy}
                onPress={() => setPhotoUri(null)}
                style={[
                  styles.removePhoto,
                  { backgroundColor: colors.surface },
                ]}
              >
                <Ionicons
                  name="trash-outline"
                  size={22}
                  color={colors.danger}
                />
              </Pressable>
            </View>
          ) : (
            <View
              style={[
                styles.photoPlaceholder,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="image-outline"
                size={42}
                color={colors.accent}
              />

              <Text
                style={[
                  styles.label,
                  { color: colors.text },
                ]}
              >
                Добавьте фотографию
              </Text>

              <Text style={{ color: colors.textMuted }}>
                Бейдж, слайд или фото с митапа
              </Text>
            </View>
          )}

          <View style={styles.photoActions}>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => {
                void handlePickPhoto('camera');
              }}
              style={[
                styles.outlineButton,
                {
                  borderColor: colors.accent,
                  opacity: busy ? 0.5 : 1,
                },
              ]}
            >
              <Ionicons
                name="camera-outline"
                size={21}
                color={colors.accent}
              />

              <Text
                style={[
                  styles.buttonText,
                  { color: colors.accent },
                ]}
              >
                Камера
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => {
                void handlePickPhoto('gallery');
              }}
              style={[
                styles.outlineButton,
                {
                  borderColor: colors.accent,
                  opacity: busy ? 0.5 : 1,
                },
              ]}
            >
              <Ionicons
                name="images-outline"
                size={21}
                color={colors.accent}
              />

              <Text
                style={[
                  styles.buttonText,
                  { color: colors.accent },
                ]}
              >
                Галерея
              </Text>
            </Pressable>
          </View>

          <View style={styles.section}>
            <Text
              style={[
                styles.label,
                { color: colors.text },
              ]}
            >
              Заметка
            </Text>

            <TextInput
              accessibilityLabel="Заметка о митапе"
              value={note}
              onChangeText={setNote}
              editable={!busy}
              placeholder="Что интересного было на митапе?"
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={1000}
              textAlignVertical="top"
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            />

            <Text
              style={[
                styles.counter,
                { color: colors.textMuted },
              ]}
            >
              {note.length}/1000
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => {
              void handleSave();
            }}
            style={[
              styles.saveButton,
              {
                backgroundColor: colors.accent,
                opacity: busy ? 0.6 : 1,
              },
            ]}
          >
            {busy ? (
              <ActivityIndicator color={colors.onAccent} />
            ) : (
              <Text
                style={[
                  styles.buttonText,
                  { color: colors.onAccent },
                ]}
              >
                Сохранить в паспорт
              </Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={handleClose}
            style={styles.cancelButton}
          >
            <Text style={{ color: colors.textMuted }}>
              Отмена
            </Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 20,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    flexShrink: 1,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  photoContainer: {
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: 220,
    borderRadius: 16,
  },
  removePhoto: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 10,
    borderRadius: 24,
  },
  photoPlaceholder: {
    height: 180,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 12,
  },
  outlineButton: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  input: {
    minHeight: 130,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  counter: {
    fontSize: 12,
    textAlign: 'right',
  },
  saveButton: {
    minHeight: 50,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
