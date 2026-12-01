import { slugify } from "./slugify.mjs";

// Formato mínimo que a lógica precisa. Como não importa `astro:content`
// em tempo de execução, estas funções podem ser testadas isoladamente.
interface CategorizedArticle {
  id: string;
  data: {
    title: string;
    categories: string[];
  };
}

export interface CategorySummary<T extends CategorizedArticle> {
  name: string;
  slug: string;
  articles: T[];
}

/** URL pública da página de uma categoria. */
export function categoryHref(name: string): string {
  const slug: string = slugify(name);
  return `/categoria/${slug}`;
}

/**
 * Agrupa artigos por categoria.
 * - Categorias são identificadas pelo slug ("Magia" e "magia" são a mesma).
 * - Um artigo que repete a categoria não é contado duas vezes.
 * - Categorias cujo slug fica vazio são ignoradas (evita a rota "/categoria/").
 * - Categorias saem em ordem alfabética (pt-BR); artigos, por título.
 */
export function buildCategories<T extends CategorizedArticle>(
  articles: T[],
): CategorySummary<T>[] {
  const bySlug = new Map<string, CategorySummary<T>>();

  for (const article of articles) {
    const seen = new Set<string>();

    for (const name of article.data.categories) {
      const slug: string = slugify(name);

      if (!slug || seen.has(slug)) continue;
      seen.add(slug);

      const entry = bySlug.get(slug) ?? { name, slug, articles: [] };
      entry.articles.push(article);
      bySlug.set(slug, entry);
    }
  }

  const categories = [...bySlug.values()];

  for (const category of categories) {
    category.articles.sort((a, b) =>
      a.data.title.localeCompare(b.data.title, "pt-BR"),
    );
  }

  return categories.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}
