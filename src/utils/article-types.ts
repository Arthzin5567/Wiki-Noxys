/**
 * Tipos de artigo aceitos pela wiki.
 * Fonte única: o schema (content.config.ts), a navegação e os rótulos derivam daqui.
 */
export const articleTypes = [
  "character",
  "creature",
  "entity",
  "location",
  "organization",
  "concept",
  "ability",
] as const;

export type ArticleType = (typeof articleTypes)[number];
