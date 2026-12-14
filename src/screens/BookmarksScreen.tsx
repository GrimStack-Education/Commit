import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlatList, StyleSheet, View } from 'react-native';

import { ArticleCard } from '../components/ArticleCard';
import { EmptyState } from '../components/EmptyState';
import { EventTicket } from '../components/EventTicket';
import { bookmarkToggled, goingToggled, toRef } from '../store/bookmarksSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/tokens';
import type { Bookmark, RootStackParamList, TabParamList } from '../types';

type BookmarksScreenProps = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Bookmarks'>,
  NativeStackScreenProps<RootStackParamList>
>;

// Закладка хранит копию материала, поэтому список работает без сети и без загрузки.
export function BookmarksScreen({ navigation }: BookmarksScreenProps) {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const bookmarks = useAppSelector((state) => state.bookmarks.items);
  const goingIds = useAppSelector((state) => state.bookmarks.goingEventIds);

  const renderItem = ({ item }: { item: Bookmark }) =>
    item.kind === 'article' ? (
      <ArticleCard
        article={item.article}
        bookmarked
        onPress={() => navigation.navigate('Detail', toRef(item))}
        onToggleBookmark={() => dispatch(bookmarkToggled(item))}
      />
    ) : (
      <EventTicket
        event={item.event}
        going={goingIds.includes(item.event.id)}
        onPress={() => navigation.navigate('Detail', toRef(item))}
        onToggleGoing={() => dispatch(goingToggled(item.event.id))}
      />
    );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <FlatList
        data={bookmarks}
        keyExtractor={(item) => {
          const ref = toRef(item);
          return `${ref.kind}-${ref.id}`;
        }}
        renderItem={renderItem}
        ListEmptyComponent={<EmptyState title="Закладок пока нет" hint="Нажмите на закладку у статьи в ленте, и она откроется здесь даже без сети." />}
        contentContainerStyle={styles.content}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, padding: spacing.lg, gap: spacing.lg },
});
