
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PassportEntry } from '../types';

const PASSPORT_KEY = '@commit/passport';

// Загрузка записей паспорта митапов.
export async function loadPassport(): Promise<PassportEntry[]> {
  const stored = await AsyncStorage.getItem(PASSPORT_KEY);

  if (!stored) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(stored);

    return Array.isArray(parsed)
      ? (parsed as PassportEntry[])
      : [];
  } catch {
    return [];
  }
}

// Сохранение записей паспорта митапов.
export async function savePassport(
  entries: PassportEntry[],
): Promise<void> {
  await AsyncStorage.setItem(
    PASSPORT_KEY,
    JSON.stringify(entries),
  );
}
