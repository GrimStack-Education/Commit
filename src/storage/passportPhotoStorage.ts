
import { Directory, File, Paths } from 'expo-file-system';

const PHOTO_DIRECTORY = 'passport-photos';

// Получение папки для фотографий паспорта.
function getPhotoDirectory(): Directory {
  return new Directory(Paths.document, PHOTO_DIRECTORY);
}

// Сохранение фотографии в постоянное хранилище.
export async function savePassportPhoto(
  sourceUri: string,
): Promise<string> {
  const directory = getPhotoDirectory();

  directory.create({
    idempotent: true,
    intermediates: true,
  });

  const source = new File(sourceUri);

  if (!source.exists) {
    throw new Error('Исходная фотография не найдена.');
  }

  const uniqueId = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;

  const destination = new File(
    directory,
    `${uniqueId}${source.extension}`,
  );

  await source.copy(destination);

  return destination.uri;
}

// Проверка наличия сохранённой фотографии.
export function passportPhotoExists(uri: string): boolean {
  try {
    return new File(uri).exists;
  } catch {
    return false;
  }
}

// Удаление фотографии из хранилища паспорта.
export function removePassportPhoto(uri: string): void {
  try {
    const directory = getPhotoDirectory();
    const file = new File(uri);

    // Не удаляем фотографии за пределами папки паспорта.
    if (file.parentDirectory.uri !== directory.uri) {
      return;
    }

    if (file.exists) {
      file.delete();
    }
  } catch (error) {
    console.warn('Не удалось удалить фотографию:', error);
  }
}
