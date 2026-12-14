import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { ArticleCard } from '../components/ArticleCard';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { EventTicket } from '../components/EventTicket';
import { LoadingState } from '../components/LoadingState';
import { SegmentedControl } from '../components/SegmentedControl';
import { TagChips } from '../components/TagChips';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { tagSelected } from '../store/bookmarksSlice';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/tokens';
import type { Article, RootStackParamList, TabParamList, TechEvent } from '../types';
import { loadSampleFeed } from './feedSampleData';
import type { SampleFeed } from './feedSampleData';

type FeedScreenProps = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Feed'>,
  NativeStackScreenProps<RootStackParamList>
>;

type FeedKind = 'article' | 'event';
type LoadStatus = 'loading' | 'succeeded' | 'failed';
type FeedItem = { kind: 'article'; article: Article } | { kind: 'event'; event: TechEvent };

const KINDS = [
  { value: 'article', label: 'Статьи' },
  { value: 'event', label: 'События' },
] as const;

function toggled<T>(set: ReadonlySet<T>, value: T): Set<T> {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
}

export function FeedScreen({ navigation }: FeedScreenProps) {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const tag = useAppSelector((state) => state.bookmarks.tag);

  const [kind, setKind] = useState<FeedKind>('article');
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [refreshing, setRefreshing] = useState(false);
  // TODO(Алиар): заменить на thunk и селекторы.
  const [feed, setFeed] = useState<SampleFeed | null>(null);
  // TODO(Алиар): bookmarksSlice / A4.
  const [bookmarkedIds, setBookmarkedIds] = useState<ReadonlySet<number>>(new Set());
  const [goingIds, setGoingIds] = useState<ReadonlySet<string>>(new Set());

  const load = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) setRefreshing(true);
    else setStatus('loading');
    try {
      setFeed(await loadSampleFeed());
      setStatus('succeeded');
    } catch {
      setStatus('failed');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const items = useMemo<FeedItem[]>(() => {
    if (!feed) return [];
    if (kind === 'article') {
      return feed.articles
        .filter((article) => tag === null || article.tags.includes(tag))
        .map((article) => ({ kind: 'article', article }));
    }
    return feed.events
      .filter((event) => tag === null || event.tags.includes(tag))
      .map((event) => ({ kind: 'event', event }));
  }, [feed, kind, tag]);

  const renderItem = ({ item }: { item: FeedItem }) =>
    item.kind === 'article' ? (
      <ArticleCard
        article={item.article}
        bookmarked={bookmarkedIds.has(item.article.id)}
        onPress={() => navigation.navigate('Detail', { kind: 'article', id: item.article.id })}
        onToggleBookmark={() => setBookmarkedIds((ids) => toggled(ids, item.article.id))}
      />
    ) : (
      <EventTicket
        event={item.event}
        going={goingIds.has(item.event.id)}
        onPress={() => navigation.navigate('Detail', { kind: 'event', id: item.event.id })}
        onToggleGoing={() => setGoingIds((ids) => toggled(ids, item.event.id))}
      />
    );

  let empty;
  if (status === 'loading') {
    empty = <LoadingState />;
  } else if (status === 'failed' && !feed) {
    empty = <ErrorState message="Проверьте соединение и попробуйте ещё раз." onRetry={() => void load(false)} />;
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
        data={status === 'loading' ? [] : items}
        keyExtractor={(item) => (item.kind === 'article' ? `a${item.article.id}` : `e${item.event.id}`)}
        renderItem={renderItem}
        ListEmptyComponent={empty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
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
