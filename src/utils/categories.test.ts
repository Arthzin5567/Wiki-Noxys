import { describe, expect, it } from "vitest";
import {
  buildCategories,
  categoryAncestors,
  categoryBreadcrumbs,
  categoryHref,
  childCategories,
  rootCategories,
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

  it("resume em um único aviso as categorias cadastradas sem artigos", () => {
    const avisos = validateCategories([], [
      { name: "Magia" },
      { name: "Fogo" },
    ]);

    expect(avisos).toEqual([
      "Categorias cadastradas sem artigos (ainda não aparecem no site): Magia, Fogo",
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

describe("hierarquia de categorias", () => {
  const cadastro = [
    { name: "Reinos" },
    { name: "Províncias", parent: "Reinos" },
    { name: "Lugares", parent: "Reinos" },
    { name: "Personagens" },
  ];

  const artigos = [
    article("r1", "Reino A", ["Reinos"]),
    article("p1", "Província X", ["Províncias"]),
    article("p2", "Província Y", ["Províncias", "Lugares"]),
    article("c1", "Carlos", ["Personagens"]),
  ];

  const categorias = buildCategories(artigos, cadastro);
  const porNome = (nome: string) => categorias.find((c) => c.name === nome);

  it("relaciona filhas e pais", () => {
    expect(porNome("Províncias")?.parentSlug).toBe("reinos");
    expect(porNome("Reinos")?.childSlugs).toEqual(["lugares", "provincias"]);
    expect(porNome("Personagens")?.childSlugs).toEqual([]);
  });

  it("separa artigos diretos de artigos com subcategorias", () => {
    const reinos = porNome("Reinos");

    expect(reinos?.articles.map((a) => a.id)).toEqual(["r1"]);
    expect(reinos?.allArticles.map((a) => a.id).sort()).toEqual([
      "p1",
      "p2",
      "r1",
    ]);
  });

  it("conta uma vez o artigo que está em duas subcategorias da mesma categoria", () => {
    const todos = porNome("Reinos")?.allArticles.map((a) => a.id) ?? [];

    expect(todos.filter((id) => id === "p2")).toHaveLength(1);
  });

  it("uma categoria só com subcategorias aparece como agrupadora", () => {
    const lista = buildCategories(
      [article("p1", "Província X", ["Províncias"])],
      cadastro,
    );
    const agrupadora = lista.find((c) => c.name === "Reinos");

    expect(agrupadora?.articles).toEqual([]);
    expect(agrupadora?.allArticles.map((a) => a.id)).toEqual(["p1"]);
  });

  it("oculta categorias cadastradas sem artigos em toda a sua subárvore", () => {
    expect(porNome("Lugares")).toBeDefined(); // p2 está em Lugares
    expect(
      buildCategories([article("c1", "Carlos", ["Personagens"])], cadastro).map(
        (c) => c.name,
      ),
    ).toEqual(["Personagens"]);
  });

  it("aceita vários níveis", () => {
    const tres = buildCategories(
      [article("a", "Aldeia", ["Aldeias"])],
      [
        { name: "Mundo" },
        { name: "Reinos", parent: "Mundo" },
        { name: "Aldeias", parent: "Reinos" },
      ],
    );

    expect(tres.map((c) => c.name)).toEqual(["Aldeias", "Mundo", "Reinos"]);
    expect(tres.find((c) => c.name === "Mundo")?.allArticles).toHaveLength(1);
    expect(tres.find((c) => c.name === "Reinos")?.parentSlug).toBe("mundo");
  });

  it("trata pai inexistente no cadastro como categoria de nível superior", () => {
    const [categoria] = buildCategories(
      [article("a", "Alfa", ["Filha"])],
      [{ name: "Filha", parent: "Pai que não existe" }],
    );

    expect(categoria).not.toHaveProperty("parentSlug");
  });

  it("quebra ciclos para a estrutura continuar sendo uma árvore", () => {
    const ciclo = buildCategories(
      [article("a", "Alfa", ["A"]), article("b", "Beta", ["B"])],
      [
        { name: "A", parent: "B" },
        { name: "B", parent: "A" },
      ],
    );

    expect(ciclo.map((c) => c.name)).toEqual(["A", "B"]);
    expect(rootCategories(ciclo).map((c) => c.name)).toEqual(["A"]);
    expect(ciclo.find((c) => c.name === "B")?.parentSlug).toBe("a");
  });

  it("ignora categoria que aponta para si mesma", () => {
    const [categoria] = buildCategories(
      [article("a", "Alfa", ["Eu"])],
      [{ name: "Eu", parent: "Eu" }],
    );

    expect(categoria).not.toHaveProperty("parentSlug");
  });

  it("categorias não cadastradas ficam no nível superior", () => {
    const lista = buildCategories([article("a", "Alfa", ["Solta"])], cadastro);

    expect(rootCategories(lista).map((c) => c.name)).toEqual(["Solta"]);
  });
});

describe("consultas à hierarquia", () => {
  const cadastro = [
    { name: "Mundo" },
    { name: "Reinos", parent: "Mundo" },
    { name: "Províncias", parent: "Reinos" },
    { name: "Personagens" },
  ];

  const lista = buildCategories(
    [
      article("p", "Província X", ["Províncias"]),
      article("c", "Carlos", ["Personagens"]),
    ],
    cadastro,
  );

  const get = (nome: string) => {
    const categoria = lista.find((c) => c.name === nome);
    if (!categoria) throw new Error(`categoria ${nome} ausente`);
    return categoria;
  };

  it("rootCategories devolve só o nível superior", () => {
    expect(rootCategories(lista).map((c) => c.name)).toEqual([
      "Mundo",
      "Personagens",
    ]);
  });

  it("childCategories devolve as filhas em ordem alfabética", () => {
    expect(childCategories(lista, get("Mundo")).map((c) => c.name)).toEqual([
      "Reinos",
    ]);
    expect(childCategories(lista, get("Personagens"))).toEqual([]);
  });

  it("categoryAncestors vai da raiz até o pai imediato", () => {
    expect(categoryAncestors(lista, get("Províncias")).map((c) => c.name)).toEqual([
      "Mundo",
      "Reinos",
    ]);
    expect(categoryAncestors(lista, get("Mundo"))).toEqual([]);
  });

  it("categoryBreadcrumbs monta Início / Categorias / ancestrais / atual", () => {
    expect(categoryBreadcrumbs(lista, get("Províncias"))).toEqual([
      { label: "Início", href: "/" },
      { label: "Categorias", href: "/categorias" },
      { label: "Mundo", href: "/categoria/mundo" },
      { label: "Reinos", href: "/categoria/reinos" },
      { label: "Províncias" },
    ]);
  });

  it("categoryBreadcrumbs de uma categoria de nível superior tem só um passo a mais", () => {
    expect(categoryBreadcrumbs(lista, get("Personagens"))).toEqual([
      { label: "Início", href: "/" },
      { label: "Categorias", href: "/categorias" },
      { label: "Personagens" },
    ]);
  });
});

describe("validateCategories com hierarquia", () => {
  it("avisa sobre pai que não está cadastrado", () => {
    const avisos = validateCategories(
      [article("a", "Alfa", ["Filha"])],
      [{ name: "Filha", parent: "Fantasma" }],
    );

    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toContain("Filha");
    expect(avisos[0]).toContain("Fantasma");
  });

  it("avisa sobre categoria que é pai de si mesma", () => {
    const avisos = validateCategories(
      [article("a", "Alfa", ["Eu"])],
      [{ name: "Eu", parent: "eu" }],
    );

    expect(avisos).toEqual(['Categoria "Eu" não pode ser pai de si mesma']);
  });

  it("relata um ciclo uma única vez, mostrando o caminho", () => {
    const avisos = validateCategories(
      [article("a", "Alfa", ["A"]), article("b", "Beta", ["B"])],
      [
        { name: "A", parent: "B" },
        { name: "B", parent: "A" },
      ],
    );

    expect(avisos).toEqual(["Ciclo nas categorias: A → B → A"]);
  });

  it("não avisa nada para uma hierarquia válida", () => {
    const avisos = validateCategories(
      [article("p", "Província", ["Províncias"])],
      [{ name: "Reinos" }, { name: "Províncias", parent: "Reinos" }],
    );

    expect(avisos).toEqual([]);
  });

  it("não considera sem artigos uma categoria cujas filhas têm artigos", () => {
    const avisos = validateCategories(
      [article("p", "Província", ["Províncias"])],
      [{ name: "Reinos" }, { name: "Províncias", parent: "Reinos" }],
    );

    expect(avisos.join(" ")).not.toContain("sem artigos");
  });
});
