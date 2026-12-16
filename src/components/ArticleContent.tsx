
import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeContext';
import { useAppDispatch } from '../store/hooks';
import { readArticleText } from '../store/articleTextThunk';
import { markdownToPlainText } from '../utils/markdownToPlainText';

interface ArticleContentProps {
  articleId: number;
}

export function ArticleContent({
  articleId,
}: ArticleContentProps) {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();

  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    const request = dispatch(readArticleText(articleId));

    void request
      .unwrap()
      .then((result) => {
        if (active) {
          setText(result.text);
          setFromCache(result.fromCache);
        }
      })
      .catch(() => {
        if (active) {
          setError(true);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      request.abort();
    };
  }, [articleId, attempt, dispatch]);

  function handleRetry() {
    setLoading(true);
    setError(false);
    setText(null);
    setAttempt((value) => value + 1);
  }

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.title,
          { color: colors.text },
        ]}
      >
        Полный текст статьи
      </Text>

      {loading ? (
        <View style={styles.status}>
          <ActivityIndicator color={colors.accent} />

          <Text style={{ color: colors.textMuted }}>
            Загрузка статьи...
          </Text>
        </View>
      ) : error ? (
        <View
          style={[
            styles.errorCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons
            name="cloud-offline-outline"
            size={32}
            color={colors.textMuted}
          />

          <Text
            style={[
              styles.message,
              { color: colors.text },
            ]}
          >
            Полный текст недоступен
          </Text>

          <Text
            style={[
              styles.message,
              { color: colors.textMuted },
            ]}
          >
            Проверьте подключение к интернету.
            Возможно, статья ещё не была загружена.
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={handleRetry}
            style={[
              styles.retryButton,
              { borderColor: colors.accent },
            ]}
          >
            <Text style={{ color: colors.accent }}>
              Повторить
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          {fromCache ? (
            <View
              style={[
                styles.offlineBadge,
                { backgroundColor: colors.accentSoft },
              ]}
            >
              <Ionicons
                name="download-outline"
                size={16}
                color={colors.accent}
              />

              <Text
                style={[
                  styles.badgeText,
                  { color: colors.accent },
                ]}
              >
                Локальная копия
              </Text>
            </View>
          ) : null}

          <Text
            selectable
            style={[
              styles.articleText,
              { color: colors.text },
            ]}
          >
            {markdownToPlainText(text ?? '')}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    marginTop: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  articleText: {
    fontSize: 16,
    lineHeight: 26,
  },
  status: {
    paddingVertical: 24,
    alignItems: 'center',
    gap: 12,
  },
  errorCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
  },
  message: {
    textAlign: 'center',
    lineHeight: 22,
  },
  retryButton: {
    borderWidth: 1,
    borderRadius: 100,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  offlineBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 100,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
