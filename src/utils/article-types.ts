import { formatCount } from "./format";

/**
 * Tipos de artigo aceitos pela wiki.
 * Fonte única: o schema (content.config.ts), a navegação e os rótulos derivam daqui.
 */
export const articleTypes = [
  "character",
  "character-gallery",
  "character-relationships",
  "character-abilities",
  "creature",
  "entity",
  "location",
  "organization",
  "concept",
  "ability",
] as const;

export type ArticleType = (typeof articleTypes)[number];

/**
 * Nome de cada tipo, em minúsculas. Record<ArticleType, ...> faz o TypeScript
 * exigir um rótulo para todo tipo novo.
 */
export const articleTypeLabels: Record<
  ArticleType,
  { singular: string; plural: string }
> = {
  character: { singular: "personagem", plural: "personagens" },
  "character-gallery": { singular: "galeria de personagem", plural: "galerias de personagens" },
  "character-relationships": { singular: "relacionamentos de personagem", plural: "relacionamentos de personagens" },
  "character-abilities": { singular: "poderes e habilidades de personagem", plural: "poderes e habilidades de personagens" },
  creature: { singular: "criatura", plural: "criaturas" },
  entity: { singular: "entidade", plural: "entidades" },
  location: { singular: "local", plural: "locais" },
  organization: { singular: "organização", plural: "organizações" },
  concept: { singular: "conceito", plural: "conceitos" },
  ability: { singular: "habilidade", plural: "habilidades" },
};

/**
 * Resume quantos artigos há de cada tipo, na ordem de `articleTypes`.
 * Ex.: "2 personagens · 1 local". Tipos sem artigos não aparecem.
 */
export function formatTypeBreakdown(
  articles: { data: { type: ArticleType } }[],
): string {
  return articleTypes
    .map((type) => ({
      type,
      count: articles.filter((article) => article.data.type === type).length,
    }))
    .filter(({ count }) => count > 0)
    .map(({ type, count }) =>
      formatCount(
        count,
        articleTypeLabels[type].singular,
        articleTypeLabels[type].plural,
      ),
    )
    .join(" · ");
}
