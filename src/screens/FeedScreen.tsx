import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text } from 'react-native';

import { ScreenPlaceholder } from '../components/ScreenPlaceholder';
import { useTheme } from '../theme/ThemeContext';
import type { RootStackParamList, TabParamList } from '../types';

type FeedScreenProps = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Feed'>,
  NativeStackScreenProps<RootStackParamList>
>;

// TODO(Стас): переключатель «Статьи / События», чипы тегов, FlatList и RefreshControl.
export function FeedScreen({ navigation }: FeedScreenProps) {
  const { colors } = useTheme();
  const buttonStyle = [styles.button, { backgroundColor: colors.accent }];
  const labelStyle = [styles.label, { color: colors.onAccent }];

  return (
    <ScreenPlaceholder title="Лента" hint="Здесь будут статьи и события">
      <Pressable
        accessibilityRole="button"
        style={buttonStyle}
        onPress={() => navigation.navigate('Detail', { kind: 'article', id: 1 })}
      >
        <Text style={labelStyle}>Тест: открыть статью 1</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        style={buttonStyle}
        onPress={() => navigation.navigate('Detail', { kind: 'event', id: '1' })}
      >
        <Text style={labelStyle}>Тест: открыть событие 1</Text>
      </Pressable>
    </ScreenPlaceholder>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 20, paddingVertical: 14, borderRadius: 10 },
  label: { fontSize: 16, fontWeight: '600' },
});
