import { getCollection, type CollectionEntry } from "astro:content";

export type Article = CollectionEntry<"articles">;

/**
 * Único ponto de acesso aos artigos publicados.
 * Qualquer página ou componente que precise da lista deve usar esta função,
 * para que a regra "rascunhos não aparecem" exista em um só lugar.
 */
export async function getPublishedArticles(): Promise<Article[]> {
  return getCollection("articles", ({ data }) => !data.draft);
}
