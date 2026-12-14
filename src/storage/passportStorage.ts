import type { PassportEntry } from '../types';

// TODO(Бека): записи паспорта митапов в AsyncStorage.
export async function loadPassport(): Promise<PassportEntry[]> {
  throw new Error('not implemented');
}

export async function savePassport(entries: PassportEntry[]): Promise<void> {
  throw new Error('not implemented');
}
