import type { BreadcrumbItem } from "./navigation";
import { slugify } from "./slugify.mjs";

/** Cadastro editorial de uma categoria (ver src/data/categories.ts). */
export interface CategoryInfo {
  /** Nome oficial, com a grafia que aparece no site. */
  name: string;
  description?: string;
  /** Nome da categoria-pai, que também precisa estar cadastrada. */
  parent?: string;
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
  /** Slug da categoria-pai; ausente nas categorias de nível superior. */
  parentSlug?: string;
  /** Slugs das subcategorias exibíveis, em ordem alfabética. */
  childSlugs: string[];
  /** Artigos diretamente nesta categoria. */
  articles: T[];
  /** Artigos desta categoria e de todas as subcategorias, sem repetição. */
  allArticles: T[];
}

/** URL pública da página de uma categoria. */
export function categoryHref(name: string): string {
  const slug: string = slugify(name);
  return `/categoria/${slug}`;
}

function byTitle(a: CategorizedArticle, b: CategorizedArticle): number {
  return a.data.title.localeCompare(b.data.title, "pt-BR");
}

function indexInfo(info: CategoryInfo[]): Map<string, CategoryInfo> {
  const bySlug = new Map<string, CategoryInfo>();

  for (const item of info) {
    const slug: string = slugify(item.name);
    if (slug && !bySlug.has(slug)) bySlug.set(slug, item);
  }

  return bySlug;
}

/**
 * Mapa slug → slug do pai. Ignora pai inexistente no cadastro, categoria que
 * aponta para si mesma e ciclos (em um ciclo, a primeira categoria do cadastro
 * perde o pai, e a estrutura volta a ser uma árvore).
 */
function resolveParents(
  infoBySlug: Map<string, CategoryInfo>,
): Map<string, string> {
  const parentOf = new Map<string, string>();

  for (const [slug, item] of infoBySlug) {
    if (!item.parent) continue;

    const parentSlug: string = slugify(item.parent);

    if (parentSlug && parentSlug !== slug && infoBySlug.has(parentSlug)) {
      parentOf.set(slug, parentSlug);
    }
  }

  for (const slug of [...parentOf.keys()]) {
    const seen = new Set([slug]);
    let current = parentOf.get(slug);

    while (current !== undefined && !seen.has(current)) {
      seen.add(current);
      current = parentOf.get(current);
    }

    if (current === slug) parentOf.delete(slug);
  }

  return parentOf;
}

/**
 * Agrupa artigos por categoria, respeitando a hierarquia do cadastro.
 *
 * - Categorias são identificadas pelo slug ("Magia" e "magia" são a mesma).
 * - Se a categoria está no cadastro, usa o nome oficial, a descrição e o pai de
 *   lá; senão, usa a primeira grafia encontrada e fica no nível superior.
 * - Uma categoria aparece se tem artigos ou se alguma subcategoria os tem;
 *   assim, uma categoria-pai pode servir só para agrupar.
 * - Um artigo que repete a categoria não é contado duas vezes, e um artigo em
 *   duas subcategorias da mesma categoria conta uma vez em `allArticles`.
 * - Categorias cujo slug fica vazio são ignoradas (evita a rota "/categoria/").
 * - Categorias e subcategorias saem em ordem alfabética (pt-BR); artigos, por título.
 */
export function buildCategories<T extends CategorizedArticle>(
  articles: T[],
  info: CategoryInfo[] = [],
): CategorySummary<T>[] {
  const infoBySlug = indexInfo(info);
  const parentOf = resolveParents(infoBySlug);

  // Artigos diretamente em cada categoria.
  const direct = new Map<string, { name: string; articles: T[] }>();

  for (const article of articles) {
    const seen = new Set<string>();

    for (const name of article.data.categories) {
      const slug: string = slugify(name);

      if (!slug || seen.has(slug)) continue;
      seen.add(slug);

      const entry = direct.get(slug) ?? { name, articles: [] };
      entry.articles.push(article);
      direct.set(slug, entry);
    }
  }

  // Visíveis: as que têm artigos e todos os seus ancestrais.
  const visible = new Set<string>();

  for (const slug of direct.keys()) {
    let current: string | undefined = slug;

    while (current !== undefined && !visible.has(current)) {
      visible.add(current);
      current = parentOf.get(current);
    }
  }

  const nameOf = (slug: string): string =>
    infoBySlug.get(slug)?.name ?? direct.get(slug)?.name ?? slug;

  const byName = (a: string, b: string) =>
    nameOf(a).localeCompare(nameOf(b), "pt-BR");

  const childrenOf = new Map<string, string[]>();

  for (const slug of visible) {
    const parentSlug = parentOf.get(slug);
    if (parentSlug === undefined) continue;

    const siblings = childrenOf.get(parentSlug) ?? [];
    siblings.push(slug);
    childrenOf.set(parentSlug, siblings);
  }

  const allCache = new Map<string, T[]>();

  function collect(slug: string): T[] {
    const cached = allCache.get(slug);
    if (cached) return cached;

    const unique = new Map<string, T>();

    for (const article of direct.get(slug)?.articles ?? []) {
      unique.set(article.id, article);
    }

    for (const child of childrenOf.get(slug) ?? []) {
      for (const article of collect(child)) unique.set(article.id, article);
    }

    const list = [...unique.values()].sort(byTitle);
    allCache.set(slug, list);

    return list;
  }

  return [...visible]
    .map((slug): CategorySummary<T> => {
      const description = infoBySlug.get(slug)?.description;
      const parentSlug = parentOf.get(slug);

      return {
        name: nameOf(slug),
        slug,
        ...(description !== undefined ? { description } : {}),
        ...(parentSlug !== undefined ? { parentSlug } : {}),
        childSlugs: [...(childrenOf.get(slug) ?? [])].sort(byName),
        articles: [...(direct.get(slug)?.articles ?? [])].sort(byTitle),
        allArticles: collect(slug),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

/** Categorias de nível superior. */
export function rootCategories<T extends CategorizedArticle>(
  categories: CategorySummary<T>[],
): CategorySummary<T>[] {
  return categories.filter((category) => category.parentSlug === undefined);
}

/** Subcategorias de uma categoria, em ordem alfabética. */
export function childCategories<T extends CategorizedArticle>(
  categories: CategorySummary<T>[],
  category: CategorySummary<T>,
): CategorySummary<T>[] {
  const bySlug = new Map(categories.map((item) => [item.slug, item]));

  return category.childSlugs.flatMap((slug) => {
    const child = bySlug.get(slug);
    return child ? [child] : [];
  });
}

/** Ancestrais de uma categoria, da raiz até o pai imediato. */
export function categoryAncestors<T extends CategorizedArticle>(
  categories: CategorySummary<T>[],
  category: CategorySummary<T>,
): CategorySummary<T>[] {
  const bySlug = new Map(categories.map((item) => [item.slug, item]));
  const path: CategorySummary<T>[] = [];

  let current =
    category.parentSlug !== undefined
      ? bySlug.get(category.parentSlug)
      : undefined;

  while (current) {
    path.unshift(current);
    current =
      current.parentSlug !== undefined
        ? bySlug.get(current.parentSlug)
        : undefined;
  }

  return path;
}

/** Caminho de navegação: Início / Categorias / ancestrais / categoria atual. */
export function categoryBreadcrumbs<T extends CategorizedArticle>(
  categories: CategorySummary<T>[],
  category: CategorySummary<T>,
): BreadcrumbItem[] {
  return [
    { label: "Início", href: "/" },
    { label: "Categorias", href: "/categorias" },
    ...categoryAncestors(categories, category).map((ancestor) => ({
      label: ancestor.name,
      href: categoryHref(ancestor.name),
    })),
    { label: category.name },
  ];
}

/**
 * Confere o uso das categorias contra o cadastro e devolve avisos:
 * nome duplicado, categoria-pai inexistente, categoria que é pai de si mesma,
 * ciclo na hierarquia, categoria usada mas não cadastrada (possível erro de
 * digitação) e categorias cadastradas que ainda não têm artigos.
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

  // Pais: inexistente ou o próprio nome.
  const rawParent = new Map<string, string>();

  for (const [slug, item] of registered) {
    if (!item.parent) continue;

    const parentSlug: string = slugify(item.parent);

    if (parentSlug === slug) {
      issues.push(`Categoria "${item.name}" não pode ser pai de si mesma`);
    } else if (!registered.has(parentSlug)) {
      issues.push(
        `Categoria "${item.name}" tem o pai "${item.parent}", que não está cadastrado`,
      );
    } else {
      rawParent.set(slug, parentSlug);
    }
  }

  // Ciclos: relata cada ciclo uma vez, na ordem do cadastro.
  const inReportedCycle = new Set<string>();

  for (const slug of rawParent.keys()) {
    if (inReportedCycle.has(slug)) continue;

    const path = [slug];
    let current = rawParent.get(slug);

    while (current !== undefined && !path.includes(current)) {
      path.push(current);
      current = rawParent.get(current);
    }

    if (current === slug) {
      for (const member of path) inReportedCycle.add(member);

      const names = [...path, slug].map(
        (member) => registered.get(member)?.name ?? member,
      );

      issues.push(`Ciclo nas categorias: ${names.join(" → ")}`);
    }
  }

  const visible = buildCategories(articles, info);
  const visibleSlugs = new Set(visible.map((category) => category.slug));

  // Usadas pelos artigos, mas ausentes do cadastro.
  for (const category of visible) {
    if (registered.has(category.slug)) continue;

    const ids = category.articles.map((article) => article.id);
    const shown = ids.slice(0, 3).join(", ");
    const rest = ids.length - 3;

    issues.push(
      `Categoria "${category.name}" não cadastrada em src/data/categories.ts (usada em ${shown}${rest > 0 ? ` e mais ${rest}` : ""})`,
    );
  }

  // Cadastradas que ainda não aparecem no site (sem artigos na categoria nem nas filhas).
  const empty = [...registered]
    .filter(([slug]) => !visibleSlugs.has(slug))
    .map(([, item]) => item.name);

  if (empty.length > 0) {
    issues.push(
      `Categorias cadastradas sem artigos (ainda não aparecem no site): ${empty.join(", ")}`,
    );
  }

  return issues;
}
