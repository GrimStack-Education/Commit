import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenPlaceholder } from '../components/ScreenPlaceholder';
import type { RootStackParamList } from '../types';

type DetailScreenProps = NativeStackScreenProps<RootStackParamList, 'Detail'>;

// TODO(Стас): статья или событие по route.params, кнопки «Пойду», закладка, «В паспорт».
export function DetailScreen({ route }: DetailScreenProps) {
  const { kind, id } = route.params;

  return (
    <ScreenPlaceholder
      title={kind === 'article' ? 'Статья' : 'Событие'}
      hint={`route.params: kind=${kind}, id=${id}`}
    />
  );
}
