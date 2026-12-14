import { bookmarksReducer, tagSelected } from '../../src/store/bookmarksSlice';

describe('bookmarksSlice: фильтр по тегу', () => {
  it('по умолчанию без фильтра', () => {
    expect(bookmarksReducer(undefined, { type: 'init' }).tag).toBeNull();
  });

  it('выбирает тег и сбрасывает его', () => {
    const withTag = bookmarksReducer(undefined, tagSelected('ai'));
    expect(withTag.tag).toBe('ai');
    expect(bookmarksReducer(withTag, tagSelected(null)).tag).toBeNull();
  });
});
