import { getCollection, type CollectionEntry } from "astro:content";
import { categoryInfo } from "../data/categories";
import { buildCategories } from "./categories";
import { isIndexableArticle, isPublishedArticle } from "./article-visibility";

export type Article = CollectionEntry<"articles">;

/**
 * Artigos publicados que pertencem aos índices, categorias e recomendações.
 * Páginas satélite são omitidas; use getAllPublishedArticles para rotas.
 */
export async function getPublishedArticles(): Promise<Article[]> {
  return getCollection(
    "articles",
    ({ data }) => isIndexableArticle(data),
  );
}

/** Publicados de todos os tipos, incluindo páginas satélite de personagens. */
export async function getAllPublishedArticles(): Promise<Article[]> {
  return getCollection("articles", ({ data }) => isPublishedArticle(data));
}

/**
 * Categorias com artigos publicados, já combinadas com o cadastro editorial
 * (src/data/categories.ts). Use esta função para que nome e descrição sejam
 * os mesmos em todo o site.
 */
export async function getCategories() {
  return buildCategories(await getPublishedArticles(), categoryInfo);
}
