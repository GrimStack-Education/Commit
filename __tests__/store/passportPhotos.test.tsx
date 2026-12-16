import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { Provider } from 'react-redux';

import { ProfileScreen } from '../../src/screens/ProfileScreen';
import { loadPassport } from '../../src/storage/passportStorage';
import { makeStore } from '../../src/store';
import { passportEntryRemoved, passportEntrySaved } from '../../src/store/passportSlice';
import { subscribeToPersistence } from '../../src/store/persistence';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { PassportEntry } from '../../src/types';

const mockDeleteFile = jest.fn<void, [string]>();

// Подменяем только файловую систему: проверяется настоящий passportPhotoStorage.
jest.mock('expo-file-system', () => {
  class Directory {
    uri: string;

    constructor(...parts: string[]) {
      this.uri = `${parts.join('/').replace(/\/+$/, '')}/`;
    }
  }

  class File {
    uri: string;
    exists = true;

    constructor(uri: string) {
      this.uri = uri;
    }

    get parentDirectory() {
      return new Directory(this.uri.slice(0, this.uri.lastIndexOf('/')));
    }

    delete() {
      mockDeleteFile(this.uri);
    }
  }

  return { Directory, File, Paths: { document: 'file:///documents' } };
});

const OLD_PHOTO = 'file:///documents/passport-photos/old.jpg';
const NEW_PHOTO = 'file:///documents/passport-photos/new.jpg';

const entry: PassportEntry = {
  id: 'passport-1',
  eventId: 'event-1',
  eventTitle: 'React Native Meetup',
  date: '2026-12-15T12:00:00.000Z',
  note: 'Заметка',
  photoUri: OLD_PHOTO,
};

// Записи в моке завершаются микрозадачами: одной макрозадачи хватает на всю очередь.
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

let unsubscribe: (() => void) | undefined;

function subscribedStore() {
  const store = makeStore({ passport: { entries: [entry] } });
  unsubscribe = subscribeToPersistence(store);
  return store;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  mockDeleteFile.mockReset();
});

afterEach(() => {
  unsubscribe?.();
  unsubscribe = undefined;
});

describe('Удаление файлов фотографий паспорта', () => {
  test('удаляет заменённое фото после сохранения записи', async () => {
    const store = subscribedStore();

    store.dispatch(passportEntrySaved({ ...entry, photoUri: NEW_PHOTO }));
    await flush();

    expect(mockDeleteFile.mock.calls).toEqual([[OLD_PHOTO]]);
  });

  test('удаляет убранное из записи фото', async () => {
    const store = subscribedStore();

    store.dispatch(passportEntrySaved({ ...entry, photoUri: null }));
    await flush();

    expect(mockDeleteFile.mock.calls).toEqual([[OLD_PHOTO]]);
  });

  test('не трогает фото, если поменялась только заметка', async () => {
    const store = subscribedStore();

    store.dispatch(passportEntrySaved({ ...entry, note: 'Другая заметка' }));
    await flush();

    expect(mockDeleteFile).not.toHaveBeenCalled();
  });

  test('оставляет старое фото, пока новая запись не сохранена', async () => {
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('нет места'));
    const warning = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const store = subscribedStore();

    store.dispatch(passportEntrySaved({ ...entry, photoUri: NEW_PHOTO }));
    await flush();

    expect(mockDeleteFile).not.toHaveBeenCalled();

    // Следующая удачная запись убирает старый файл, оставленный после неудачной.
    store.dispatch(passportEntrySaved({ ...entry, photoUri: NEW_PHOTO, note: 'Повтор' }));
    await flush();

    expect(mockDeleteFile.mock.calls).toEqual([[OLD_PHOTO]]);
    warning.mockRestore();
  });

  test('ошибка удаления файла не ломает сохранение', async () => {
    mockDeleteFile.mockImplementation(() => {
      throw new Error('файл занят');
    });
    const warning = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const store = subscribedStore();

    store.dispatch(passportEntrySaved({ ...entry, photoUri: NEW_PHOTO }));
    await flush();
    store.dispatch(passportEntryRemoved(entry.id));
    await flush();

    expect(mockDeleteFile.mock.calls).toEqual([[OLD_PHOTO], [NEW_PHOTO]]);
    expect(await loadPassport()).toEqual([]);
    warning.mockRestore();
  });

  test('удаление записи в «Профиле» удаляет и её фото', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const store = subscribedStore();

    await render(
      <Provider store={store}>
        <ThemeProvider>
          <ProfileScreen />
        </ThemeProvider>
      </Provider>,
    );

    await fireEvent.press(screen.getByLabelText('Удалить запись'));
    const confirm = alert.mock.calls[0][2]?.find((button) => button.style === 'destructive');

    await act(async () => {
      confirm?.onPress?.();
      await flush();
    });

    expect(mockDeleteFile.mock.calls).toEqual([[OLD_PHOTO]]);
    expect(await loadPassport()).toEqual([]);
    alert.mockRestore();
  });
});
