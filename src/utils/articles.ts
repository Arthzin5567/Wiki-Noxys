import { getCollection, type CollectionEntry } from "astro:content";
import { categoryInfo } from "../data/categories";
import { buildCategories } from "./categories";

export type Article = CollectionEntry<"articles">;

/**
 * Único ponto de acesso aos artigos publicados.
 * Qualquer página ou componente que precise da lista deve usar esta função,
 * para que a regra "rascunhos não aparecem" exista em um só lugar.
 */
export async function getPublishedArticles(): Promise<Article[]> {
  return getCollection("articles", ({ data }) => !data.draft);
}

/**
 * Categorias com artigos publicados, já combinadas com o cadastro editorial
 * (src/data/categories.ts). Use esta função para que nome e descrição sejam
 * os mesmos em todo o site.
 */
export async function getCategories() {
  return buildCategories(await getPublishedArticles(), categoryInfo);
}
