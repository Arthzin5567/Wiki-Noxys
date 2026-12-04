import { slugify } from "./slugify.mjs";

/** Cadastro editorial de uma categoria (ver src/data/categories.ts). */
export interface CategoryInfo {
  name: string;
  description: string;
}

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
  description?: string;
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
 * - Se a categoria está no cadastro, usa o nome oficial e a descrição de lá;
 *   senão, usa a primeira grafia encontrada e fica sem descrição.
 * - Um artigo que repete a categoria não é contado duas vezes.
 * - Categorias cujo slug fica vazio são ignoradas (evita a rota "/categoria/").
 * - Categorias saem em ordem alfabética (pt-BR); artigos, por título.
 */
export function buildCategories<T extends CategorizedArticle>(
  articles: T[],
  info: CategoryInfo[] = [],
): CategorySummary<T>[] {
  const infoBySlug = new Map<string, CategoryInfo>();

  for (const item of info) {
    const slug: string = slugify(item.name);
    if (slug && !infoBySlug.has(slug)) infoBySlug.set(slug, item);
  }

  const bySlug = new Map<string, CategorySummary<T>>();

  for (const article of articles) {
    const seen = new Set<string>();

    for (const name of article.data.categories) {
      const slug: string = slugify(name);

      if (!slug || seen.has(slug)) continue;
      seen.add(slug);

      let entry = bySlug.get(slug);

      if (!entry) {
        const registered = infoBySlug.get(slug);

        entry = {
          name: registered?.name ?? name,
          slug,
          ...(registered ? { description: registered.description } : {}),
          articles: [],
        };

        bySlug.set(slug, entry);
      }

      entry.articles.push(article);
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

/**
 * Confere o uso das categorias contra o cadastro e devolve avisos:
 * categoria usada mas não cadastrada (possível erro de digitação),
 * cadastrada mas sem artigos, e nome duplicado no cadastro.
 */
export function validateCategories<T extends CategorizedArticle>(
  articles: T[],
  info: CategoryInfo[],
): string[] {
  const issues: string[] = [];
  const registered = new Map<string, CategoryInfo>();

  for (const item of info) {
    const slug: string = slugify(item.name);
    const previous = registered.get(slug);

    if (previous) {
      issues.push(
        `Categoria duplicada no cadastro: "${previous.name}" e "${item.name}"`,
      );
    } else {
      registered.set(slug, item);
    }
  }

  const used = buildCategories(articles);
  const usedSlugs = new Set(used.map((category) => category.slug));

  for (const category of used) {
    if (registered.has(category.slug)) continue;

    const ids = category.articles.map((article) => article.id);
    const shown = ids.slice(0, 3).join(", ");
    const rest = ids.length - 3;

    issues.push(
      `Categoria "${category.name}" não cadastrada em src/data/categories.ts (usada em ${shown}${rest > 0 ? ` e mais ${rest}` : ""})`,
    );
  }

  for (const [slug, item] of registered) {
    if (!usedSlugs.has(slug)) {
      issues.push(
        `Categoria cadastrada "${item.name}" não é usada por nenhum artigo`,
      );
    }
  }

  return issues;
}
