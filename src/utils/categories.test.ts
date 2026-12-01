import { describe, expect, it } from "vitest";
import { buildCategories, categoryHref } from "./categories";

function article(id: string, title: string, categories: string[]) {
  return { id, data: { title, categories } };
}

describe("categoryHref", () => {
  it("monta a URL a partir do slug do nome", () => {
    expect(categoryHref("Artigos de teste")).toBe("/categoria/artigos-de-teste");
    expect(categoryHref("Ação")).toBe("/categoria/acao");
  });
});

describe("buildCategories", () => {
  it("retorna lista vazia quando não há artigos", () => {
    expect(buildCategories([])).toEqual([]);
  });

  it("agrupa os artigos de cada categoria", () => {
    const categorias = buildCategories([
      article("1", "Alfa", ["Magia"]),
      article("2", "Beta", ["Magia", "Nobreza"]),
    ]);

    expect(categorias.map((c) => c.slug)).toEqual(["magia", "nobreza"]);
    expect(categorias.map((c) => c.articles.map((a) => a.id))).toEqual([
      ["1", "2"],
      ["2"],
    ]);
  });

  it("trata grafias que geram o mesmo slug como uma só categoria", () => {
    const categorias = buildCategories([
      article("1", "Alfa", ["Magia"]),
      article("2", "Beta", ["magia"]),
    ]);

    expect(categorias).toHaveLength(1);
    expect(categorias.flatMap((c) => c.articles.map((a) => a.id))).toEqual([
      "1",
      "2",
    ]);
  });

  it("mantém o nome da primeira grafia encontrada", () => {
    const categorias = buildCategories([
      article("1", "Alfa", ["Magia"]),
      article("2", "Beta", ["MAGIA"]),
    ]);

    expect(categorias.map((c) => c.name)).toEqual(["Magia"]);
  });

  it("não conta duas vezes um artigo que repete a categoria", () => {
    const categorias = buildCategories([
      article("1", "Alfa", ["Magia", "magia", "Magia"]),
    ]);

    expect(categorias.flatMap((c) => c.articles)).toHaveLength(1);
  });

  it("ignora categorias cujo slug fica vazio", () => {
    const categorias = buildCategories([article("1", "Alfa", ["???", ""])]);

    expect(categorias).toEqual([]);
  });

  it("ordena as categorias alfabeticamente, respeitando acentos", () => {
    const categorias = buildCategories([
      article("1", "Alfa", ["Fogo"]),
      article("2", "Beta", ["Édito"]),
      article("3", "Gama", ["Ar"]),
    ]);

    expect(categorias.map((c) => c.name)).toEqual(["Ar", "Édito", "Fogo"]);
  });

  it("ordena os artigos de cada categoria por título", () => {
    const [categoria] = buildCategories([
      article("1", "Zeta", ["Magia"]),
      article("2", "Árvore", ["Magia"]),
      article("3", "Beta", ["Magia"]),
    ]);

    expect(categoria?.articles.map((a) => a.data.title)).toEqual([
      "Árvore",
      "Beta",
      "Zeta",
    ]);
  });

  it("não altera a lista de artigos recebida", () => {
    const entrada = [
      article("1", "Zeta", ["Magia"]),
      article("2", "Alfa", ["Magia"]),
    ];

    buildCategories(entrada);

    expect(entrada.map((a) => a.id)).toEqual(["1", "2"]);
  });

  it("ignora artigos sem categorias", () => {
    expect(buildCategories([article("1", "Alfa", [])])).toEqual([]);
  });
});
