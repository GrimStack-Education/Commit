import * as ImagePicker from 'expo-image-picker';

import { pickPassportPhoto } from '../../src/utils/passportPhotoPicker';

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const sources = [
  ['camera', ImagePicker.requestCameraPermissionsAsync, ImagePicker.launchCameraAsync],
  ['gallery', ImagePicker.requestMediaLibraryPermissionsAsync, ImagePicker.launchImageLibraryAsync],
] as const;

const permission = (granted: boolean, canAskAgain: boolean) =>
  ({ granted, canAskAgain }) as ImagePicker.PermissionResponse;

beforeEach(() => {
  jest.resetAllMocks();
});

describe.each(sources)('Выбор фото: %s', (source, request, launch) => {
  test.each([true, false])('отказ в доступе (canAskAgain: %s) возвращается без открытия выбора', async (canAskAgain) => {
    jest.mocked(request).mockResolvedValue(permission(false, canAskAgain));

    await expect(pickPassportPhoto(source)).resolves.toEqual({ status: 'denied', canAskAgain });
    expect(launch).not.toHaveBeenCalled();
  });

  test('отмена выбора не считается ошибкой', async () => {
    jest.mocked(request).mockResolvedValue(permission(true, true));
    jest.mocked(launch).mockResolvedValue({ canceled: true, assets: null });

    await expect(pickPassportPhoto(source)).resolves.toEqual({ status: 'cancelled' });
  });
});
