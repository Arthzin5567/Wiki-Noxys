import { slugify, getArticleSlug } from './slugify.mjs';

/**
 * Remove trechos de código do texto Markdown.
 *
 * O plugin remark-wiki-links não transforma [[links]] dentro de código, então o
 * validador também precisa ignorá-los; senão, exemplos de sintaxe escritos em
 * blocos de código seriam apontados como referências quebradas.
 *
 * Cobre blocos cercados (``` ou ~~~, inclusive sem fechamento, que seguem até o
 * fim do texto) e código em linha na mesma linha. Blocos indentados com quatro
 * espaços não são tratados.
 */
export function stripCode(body) {
  const keptLines = [];
  let fence = null; // { char, size } enquanto estamos dentro de um bloco cercado

  for (const line of body.split('\n')) {
    const opening = line.match(/^ {0,3}(`{3,}|~{3,})/);

    if (fence) {
      // O bloco fecha com um cerco do mesmo tipo, de tamanho igual ou maior,
      // sem nenhum outro texto na linha.
      const closes =
        opening &&
        opening[1][0] === fence.char &&
        opening[1].length >= fence.size &&
        /^ {0,3}[`~]+\s*$/.test(line);

      if (closes) fence = null;
      continue;
    }

    if (opening) {
      fence = { char: opening[1][0], size: opening[1].length };
      continue;
    }

    keptLines.push(line);
  }

  // Código em linha: sequência de crases fechada por outra do mesmo tamanho.
  return keptLines.join('\n').replace(/(`+)(?!`)[^\n]*?(?<!`)\1(?!`)/g, '');
}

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

  // Depois, verificamos os wikilinks de cada artigo (fora de trechos de código).
  for (const article of articles) {
    const body = stripCode(article.body ?? '');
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

/** Throws when two published articles would generate the same static route. */
export function assertUniqueArticleSlugs(articles) {
  const owners = new Map();

  for (const article of articles) {
    const slug = getArticleSlug(article.id);
    const previous = owners.get(slug);

    if (previous) {
      throw new Error(
        `Slug duplicado "${slug}": ${previous} e ${article.id}`,
      );
    }

    owners.set(slug, article.id);
  }
}

/** Verifica se páginas satélite apontam para um artigo principal publicado. */
export function assertCharacterPageParents(articles) {
  const characters = new Set(
    articles
      .filter((article) => article.data.type === 'character' && !article.data.parentCharacter)
      .map((article) => getArticleSlug(article.id)),
  );

  for (const article of articles) {
    const parent = article.data.parentCharacter;

    if (parent && !characters.has(parent)) {
      throw new Error(
        `Página satélite "${article.id}" aponta para personagem inexistente: "${parent}".`,
      );
    }
  }
}
