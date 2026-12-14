// TODO(Бека): офлайн-текст сохранённых статей.
export async function loadArticleText(articleId: number): Promise<string | null> {
  throw new Error('not implemented');
}

export async function saveArticleText(articleId: number, text: string): Promise<void> {
  throw new Error('not implemented');
}

export async function removeArticleText(articleId: number): Promise<void> {
  throw new Error('not implemented');
}
