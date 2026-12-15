
import AsyncStorage from '@react-native-async-storage/async-storage';

const ARTICLE_TEXT_PREFIX = '@commit/article-text:';

// Формирование уникального ключа статьи.
function getArticleKey(articleId: number): string {
  return `${ARTICLE_TEXT_PREFIX}${articleId}`;
}

// Загрузка сохранённого текста статьи.
export async function loadArticleText(
  articleId: number,
): Promise<string | null> {
  return AsyncStorage.getItem(getArticleKey(articleId));
}

// Сохранение полного текста статьи.
export async function saveArticleText(
  articleId: number,
  text: string,
): Promise<void> {
  await AsyncStorage.setItem(
    getArticleKey(articleId),
    text,
  );
}

// Удаление локального текста статьи.
export async function removeArticleText(
  articleId: number,
): Promise<void> {
  await AsyncStorage.removeItem(
    getArticleKey(articleId),
  );
}
