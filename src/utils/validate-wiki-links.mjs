import { slugify, getArticleSlug } from './slugify.mjs';

export function validateWikiLinks(articles) {
  const issues = [];
  const slugs = new Map();

  // Primeiro, registramos os slugs de todos os artigos.
  for (const article of articles) {
    const slug = getArticleSlug(article.id);

    if (slugs.has(slug)) {
      issues.push(
        `Slug duplicado "${slug}": ${slugs.get(slug)} e ${article.id}`
      );
    } else {
      slugs.set(slug, article.id);
    }
  }

  // Depois, verificamos os wikilinks de cada artigo.
  for (const article of articles) {
    const body = article.body ?? '';
    const matches = body.matchAll(/\[\[([^\]]+)\]\]/g);

    for (const match of matches) {
      const target = match[1]
        .split('|')[0]
        .trim();

      const slug = slugify(target);

      if (!slugs.has(slug)) {
        issues.push(
          `Referência quebrada em "${article.id}": [[${match[1]}]] → /wiki/${slug}`
        );
      }
    }
  }

  return issues;
}