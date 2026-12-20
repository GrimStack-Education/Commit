import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { ArticleCard } from '../components/ArticleCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { EventTicket } from '../components/EventTicket';
import { LoadingState } from '../components/LoadingState';
import { SegmentedControl } from '../components/SegmentedControl';
import { TagChips } from '../components/TagChips';
import { loadArticles } from '../store/articlesSlice';
import { bookmarkToggled, goingToggled, tagSelected } from '../store/bookmarksSlice';
import { loadEvents, selectVisibleEvents } from '../store/eventsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/tokens';
import type { Article, RootStackParamList, TabParamList, TechEvent } from '../types';

type FeedScreenProps = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Feed'>,
  NativeStackScreenProps<RootStackParamList>
>;

type FeedKind = 'article' | 'event';
type FeedItem = { kind: 'article'; article: Article } | { kind: 'event'; event: TechEvent };

const KINDS = [
  { value: 'article', label: 'Статьи' },
  { value: 'event', label: 'События' },
] as const;

export function FeedScreen({ navigation }: FeedScreenProps) {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const tag = useAppSelector((state) => state.bookmarks.tag);
  const articles = useAppSelector((state) => state.articles);
  const events = useAppSelector((state) => state.events);
  const visibleEvents = useAppSelector(selectVisibleEvents);

  const [kind, setKind] = useState<FeedKind>('article');
  const [refreshing, setRefreshing] = useState(false);
  const bookmarks = useAppSelector((state) => state.bookmarks.items);
  const goingIds = useAppSelector((state) => state.bookmarks.goingEventIds);
  // Set, чтобы карточке не искать по массиву на каждой строке списка.
  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.flatMap((bookmark) => (bookmark.kind === 'article' ? [bookmark.article.id] : []))),
    [bookmarks],
  );

  // Все запросы статей (смена тега, свайп, «Повторить») идут через эту функцию:
  // прошлый отменяем, чтобы поздний ответ не перезаписал свежий.
  const articlesRequest = useRef<{ abort: () => void } | null>(null);
  const requestArticles = useCallback(() => {
    articlesRequest.current?.abort();
    const request = dispatch(loadArticles(tag));
    articlesRequest.current = request;
    return request;
  }, [dispatch, tag]);

  useEffect(() => {
    void requestArticles();
    return () => articlesRequest.current?.abort();
  }, [requestArticles]);

  // С событиями так же: поздний сбой первого запроса иначе закрыл бы ошибкой уже обновлённый список.
  const eventsRequest = useRef<{ abort: () => void } | null>(null);
  const requestEvents = useCallback(() => {
    eventsRequest.current?.abort();
    const request = dispatch(loadEvents());
    eventsRequest.current = request;
    return request;
  }, [dispatch]);

  useEffect(() => {
    void requestEvents();
    return () => eventsRequest.current?.abort();
  }, [requestEvents]);

  const current = kind === 'article' ? articles : events;
  const reload = () => (kind === 'article' ? requestArticles() : requestEvents());

  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  const items = useMemo<FeedItem[]>(
    () =>
      kind === 'article'
        ? articles.items.map((article) => ({ kind: 'article', article }))
        : visibleEvents.map((event) => ({ kind: 'event', event })),
    [kind, articles.items, visibleEvents],
  );

  const renderItem = ({ item }: { item: FeedItem }) =>
    item.kind === 'article' ? (
      <ArticleCard
        article={item.article}
        bookmarked={bookmarkedIds.has(item.article.id)}
        onPress={() => navigation.navigate('Detail', { kind: 'article', id: item.article.id })}
        onToggleBookmark={() => dispatch(bookmarkToggled({ kind: 'article', article: item.article }))}
      />
    ) : (
      <EventTicket
        event={item.event}
        going={goingIds.includes(item.event.id)}
        onPress={() => navigation.navigate('Detail', { kind: 'event', id: item.event.id })}
        onToggleGoing={() => dispatch(goingToggled(item.event.id))}
      />
    );

  let empty;
  if (current.status === 'idle' || current.status === 'loading') {
    empty = <LoadingState />;
  } else if (current.status === 'failed') {
    empty = <ErrorState message={current.error ?? 'Проверьте соединение и попробуйте ещё раз.'} onRetry={() => void reload()} />;
  } else {
    empty = (
      <EmptyState
        title="Пока ничего нет"
        hint={tag ? `По тегу #${tag} ничего не нашлось. Выберите «Все» или другой тег.` : 'Потяните вниз, чтобы обновить.'}
      />
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={styles.controls}>
        <SegmentedControl options={KINDS} value={kind} onChange={setKind} />
      </View>
      <TagChips selected={tag} onSelect={(next) => dispatch(tagSelected(next))} />
      <FlatList
        testID="feed-list"
        // При свайпе список остаётся на месте, при первой загрузке и смене тега — индикатор.
        // Ошибка закрывает список: иначе под новым тегом остались бы статьи прошлого и сбой был бы не виден.
        data={(current.status === 'loading' && !refreshing) || current.status === 'failed' ? [] : items}
        keyExtractor={(item) => (item.kind === 'article' ? `a${item.article.id}` : `e${item.event.id}`)}
        renderItem={renderItem}
        ListEmptyComponent={empty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refresh()}
            tintColor={colors.accent}
            colors={[colors.accent]}
            progressBackgroundColor={colors.surface}
          />
        }
        contentContainerStyle={styles.content}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  controls: { marginHorizontal: spacing.lg, marginTop: spacing.sm, marginBottom: spacing.xs },
  content: { flexGrow: 1, padding: spacing.lg, gap: spacing.lg },
});
