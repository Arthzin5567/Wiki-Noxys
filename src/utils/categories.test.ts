import { describe, expect, it } from "vitest";
import {
  buildCategories,
  categoryHref,
  validateCategories,
} from "./categories";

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

describe("buildCategories com cadastro", () => {
  const cadastro = [
    { name: "Magia Arcana", description: "Tudo sobre magia." },
    { name: "Nobreza", description: "Casas e títulos." },
  ];

  it("usa o nome oficial e a descrição do cadastro", () => {
    const categorias = buildCategories(
      [article("1", "Alfa", ["magia arcana"])],
      cadastro,
    );

    expect(categorias.map((c) => c.name)).toEqual(["Magia Arcana"]);
    expect(categorias.map((c) => c.description)).toEqual(["Tudo sobre magia."]);
  });

  it("mantém a primeira grafia e fica sem descrição quando não há cadastro", () => {
    const [categoria] = buildCategories(
      [article("1", "Alfa", ["Fogo"])],
      cadastro,
    );

    expect(categoria?.name).toBe("Fogo");
    expect(categoria).not.toHaveProperty("description");
  });

  it("não cria categorias só por estarem no cadastro", () => {
    expect(buildCategories([], cadastro)).toEqual([]);
  });

  it("usa a primeira entrada quando o cadastro repete o nome", () => {
    const [categoria] = buildCategories(
      [article("1", "Alfa", ["Magia"])],
      [
        { name: "Magia", description: "primeira" },
        { name: "magia", description: "segunda" },
      ],
    );

    expect(categoria?.description).toBe("primeira");
  });
});

describe("validateCategories", () => {
  const cadastro = [{ name: "Magia", description: "Descrição." }];

  it("não avisa nada quando tudo está cadastrado e em uso", () => {
    expect(
      validateCategories([article("1", "Alfa", ["magia"])], cadastro),
    ).toEqual([]);
  });

  it("avisa sobre categoria usada e não cadastrada, com o artigo de origem", () => {
    const avisos = validateCategories(
      [article("characters/a.md", "Alfa", ["Magia", "Nobresa"])],
      cadastro,
    );

    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toContain("Nobresa");
    expect(avisos[0]).toContain("characters/a.md");
  });

  it("limita a lista de artigos citados no aviso", () => {
    const artigos = ["a", "b", "c", "d", "e"].map((id) =>
      article(`${id}.md`, id, ["Nova"]),
    );

    const [aviso] = validateCategories(artigos, cadastro);

    expect(aviso).toContain("a.md, b.md, c.md");
    expect(aviso).toContain("e mais 2");
    expect(aviso).not.toContain("d.md");
  });

  it("avisa sobre categoria cadastrada que nenhum artigo usa", () => {
    const avisos = validateCategories([], cadastro);

    expect(avisos).toEqual([
      'Categoria cadastrada "Magia" não é usada por nenhum artigo',
    ]);
  });

  it("avisa sobre nomes duplicados no cadastro", () => {
    const avisos = validateCategories(
      [article("1", "Alfa", ["Magia"])],
      [
        { name: "Magia", description: "a" },
        { name: "magia", description: "b" },
      ],
    );

    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toContain("duplicada");
  });

  it("trata grafias diferentes da mesma categoria como cadastradas", () => {
    expect(
      validateCategories([article("1", "Alfa", ["MAGIA"])], cadastro),
    ).toEqual([]);
  });
});
