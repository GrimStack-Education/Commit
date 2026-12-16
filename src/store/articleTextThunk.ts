
import { createAsyncThunk } from '@reduxjs/toolkit';

import { fetchArticleText } from '../services/articlesApi';
import {
  loadArticleText,
  saveArticleText,
} from '../storage/articleTextStorage';
import { selectIsBookmarked } from './bookmarksSlice';
import type { RootState } from './index';

const createStateThunk = createAsyncThunk.withTypes<{ state: RootState }>();

export const readArticleText = createStateThunk(
  'articles/readText',
  async (articleId: number, { getState }) => {
    // Сначала проверяем локальное хранилище.
    const cached = await loadArticleText(articleId).catch(
      () => null,
    );

    if (cached?.trim()) {
      return {
        text: cached,
        fromCache: true,
      };
    }

    // Если локальной копии нет, обращаемся к API.
    const text = await fetchArticleText(articleId);

    if (typeof text !== 'string' || !text.trim()) {
      throw new Error('Текст статьи недоступен.');
    }

    // Загрузка при добавлении закладки могла не удаться: докачиваем копию здесь.
    // Закладку проверяем после запроса, её могли убрать, пока шла загрузка.
    if (selectIsBookmarked(getState(), { kind: 'article', id: articleId })) {
      // Ошибка записи не должна прятать уже загруженный текст.
      await saveArticleText(articleId, text).catch((error) => {
        console.warn(`Не удалось сохранить копию статьи ${articleId}:`, error);
      });
    }

    return {
      text,
      fromCache: false,
    };
  },
);
