
import { createAsyncThunk } from '@reduxjs/toolkit';

import { fetchArticleText } from '../services/articlesApi';
import { loadArticleText } from '../storage/articleTextStorage';

export const readArticleText = createAsyncThunk(
  'articles/readText',
  async (articleId: number) => {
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

    return {
      text,
      fromCache: false,
    };
  },
);
