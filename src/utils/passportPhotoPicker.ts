
import * as ImagePicker from 'expo-image-picker';

export type PhotoSource = 'camera' | 'gallery';

export type PhotoPickerResult =
  | { status: 'success'; uri: string }
  | { status: 'cancelled' }
  | { status: 'denied'; canAskAgain: boolean }
  | { status: 'error'; message: string };

// Получение фотографии для паспорта митапов.
export async function pickPassportPhoto(
  source: PhotoSource,
): Promise<PhotoPickerResult> {
  try {
    // Запрашиваем разрешение в зависимости от источника.
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      return {
        status: 'denied',
        canAskAgain: permission.canAskAgain,
      };
    }

    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
      allowsMultipleSelection: false,
    };

    // Открываем камеру или галерею.
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);

    // Пользователь отменил выбор фотографии.
    if (result.canceled) {
      return { status: 'cancelled' };
    }

    const asset = result.assets[0];

    if (!asset?.uri) {
      return {
        status: 'error',
        message: 'Не удалось получить фотографию.',
      };
    }

    return {
      status: 'success',
      uri: asset.uri,
    };
  } catch (error) {
    console.warn('Ошибка получения фотографии:', error);

    return {
      status: 'error',
      message: 'Не удалось открыть камеру или галерею.',
    };
  }
}
