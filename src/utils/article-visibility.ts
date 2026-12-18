interface ArticleVisibility {
  draft?: boolean;
  parentCharacter?: string;
}

/** Only published entries can receive a public route. */
export function isPublishedArticle(data: ArticleVisibility): boolean {
  return !data.draft;
}

/** Character supplements have routes but stay out of general content indexes. */
export function isIndexableArticle(data: ArticleVisibility): boolean {
  return isPublishedArticle(data) && !data.parentCharacter;
}
