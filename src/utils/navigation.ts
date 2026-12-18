import type { ArticleType } from "./article-types";

export type { ArticleType };

export interface ContentSection {
  /** Nome usado em menus, títulos e breadcrumbs. */
  name: string;
  href: string;
  description: string;
  /** Tipos de artigo listados nesta seção. */
  types: ArticleType[];
  /** Substantivo usado nas contagens: [singular, plural]. */
  noun: [singular: string, plural: string];
}

type SectionId =
  | "characters"
  | "bestiary"
  | "entities"
  | "organizations"
  | "abilitiesAndConcepts"
  | "world";

/**
 * Fonte única das seções de conteúdo da wiki.
 * Sidebar, home, breadcrumbs e páginas de índice leem daqui.
 */
export const sections: Record<SectionId, ContentSection> = {
  characters: {
    name: "Personagens",
    href: "/personagens",
    description: "Conheça os personagens que habitam o universo de Noxys.",
    types: [
      "character",
      "character-gallery",
      "character-relationships",
      "character-abilities",
    ],
    noun: ["personagem", "personagens"],
  },
  bestiary: {
    name: "Bestiário",
    href: "/bestiario",
    description:
      "Conheça as criaturas e os seres que habitam o universo de Noxys.",
    types: ["creature"],
    noun: ["criatura", "criaturas"],
  },
  entities: {
    name: "Entidades",
    href: "/entidades",
    description: "Conheça as entidades presentes no universo de Noxys.",
    types: ["entity"],
    noun: ["entidade", "entidades"],
  },
  organizations: {
    name: "Organizações",
    href: "/organizacoes",
    description: "Conheça os grupos, instituições e organizações de Noxys.",
    types: ["organization"],
    noun: ["organização", "organizações"],
  },
  abilitiesAndConcepts: {
    name: "Habilidades e conceitos",
    href: "/habilidades-e-conceitos",
    description:
      "Explore as habilidades, os conceitos e os elementos que compõem o universo de Noxys.",
    types: ["ability", "concept"],
    noun: ["artigo", "artigos"],
  },
  world: {
    name: "Mundo",
    href: "/mundo",
    description:
      "Explore o mundo, a história e os reinos do universo de Noxys.",
    types: ["location"],
    noun: ["local", "locais"],
  },
};

/** Seções na ordem em que aparecem nos menus. */
export const sectionList: ContentSection[] = Object.values(sections);

/**
 * Seção à qual um tipo de artigo pertence.
 * Falha no build se um tipo novo for criado no schema sem seção correspondente.
 */
export function sectionForType(type: ArticleType): ContentSection {
  const section = sectionList.find((item) => item.types.includes(type));

  if (!section) {
    throw new Error(
      `Nenhuma seção cobre o tipo de artigo "${type}". Atualize src/utils/navigation.ts.`,
    );
  }

  return section;
}

/** Quantidade de artigos pertencentes a uma seção. */
export function countInSection(
  articles: { data: { type: ArticleType } }[],
  section: ContentSection,
): number {
  return articles.filter((article) => section.types.includes(article.data.type))
    .length;
}

/** Remove a barra final de um caminho ("/mundo/" → "/mundo"); vazio vira "/". */
export function normalizePath(pathname: string): string {
  return pathname.replace(/\/$/, "") || "/";
}

/**
 * Indica se `href` corresponde à página atual ou a uma página dentro dele.
 * A raiz "/" só corresponde a si mesma.
 */
export function isCurrentPath(currentPath: string, href: string): boolean {
  if (href === "/") return currentPath === "/";

  return currentPath === href || currentPath.startsWith(`${href}/`);
}

/** Um passo do caminho de navegação; o último (página atual) não tem `href`. */
export interface BreadcrumbItem {
  label: string;
  href?: string;
}

/** Caminho de navegação de um artigo: Início / Seção / Título. */
export function articleBreadcrumbs(
  title: string,
  type: ArticleType,
): BreadcrumbItem[] {
  const section = sectionForType(type);

  return [
    { label: "Início", href: "/" },
    { label: section.name, href: section.href },
    { label: title },
  ];
}
