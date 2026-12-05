import { describe, expect, it } from "vitest";
import { articleTypes } from "./article-types";
import {
  articleBreadcrumbs,
  countInSection,
  isCurrentPath,
  normalizePath,
  sectionForType,
  sectionList,
  sections,
  type ArticleType,
} from "./navigation";

describe("seções de navegação", () => {
  it.each(articleTypes)("o tipo %s pertence a exatamente uma seção", (tipo) => {
    const donas = sectionList.filter((secao) => secao.types.includes(tipo));

    expect(donas).toHaveLength(1);
  });

  it("nenhuma seção lista um tipo inexistente", () => {
    const validos: readonly string[] = articleTypes;

    for (const secao of sectionList) {
      for (const tipo of secao.types) {
        expect(validos).toContain(tipo);
      }
    }
  });

  it("os endereços são únicos, absolutos e sem barra final", () => {
    const enderecos = sectionList.map((secao) => secao.href);

    expect(new Set(enderecos).size).toBe(enderecos.length);

    for (const href of enderecos) {
      expect(href).toMatch(/^\/[a-z0-9-]+$/);
    }
  });

  it("toda seção tem nome, descrição e substantivos de contagem", () => {
    for (const secao of sectionList) {
      expect(secao.name).not.toBe("");
      expect(secao.description).not.toBe("");
      expect(secao.noun[0]).not.toBe(secao.noun[1]);
    }
  });
});

describe("sectionForType", () => {
  it("encontra a seção de cada tipo", () => {
    expect(sectionForType("character")).toBe(sections.characters);
    expect(sectionForType("creature")).toBe(sections.bestiary);
    expect(sectionForType("location")).toBe(sections.world);
  });

  it("agrupa habilidades e conceitos na mesma seção", () => {
    expect(sectionForType("ability")).toBe(sectionForType("concept"));
    expect(sectionForType("ability").href).toBe("/habilidades-e-conceitos");
  });

  it("falha com mensagem clara para um tipo sem seção", () => {
    expect(() => sectionForType("inexistente" as ArticleType)).toThrow(
      /inexistente/,
    );
  });
});

describe("countInSection", () => {
  const artigos: { data: { type: ArticleType } }[] = [
    { data: { type: "ability" } },
    { data: { type: "concept" } },
    { data: { type: "character" } },
  ];

  it("conta todos os tipos da seção", () => {
    expect(countInSection(artigos, sections.abilitiesAndConcepts)).toBe(2);
  });

  it("retorna 0 quando a seção não tem artigos", () => {
    expect(countInSection(artigos, sections.bestiary)).toBe(0);
  });

  it("retorna 0 para uma lista vazia", () => {
    expect(countInSection([], sections.characters)).toBe(0);
  });
});

describe("normalizePath", () => {
  it.each([
    ["/personagens/", "/personagens"],
    ["/personagens", "/personagens"],
    ["/", "/"],
    ["", "/"],
    ["/mundo/reinos/", "/mundo/reinos"],
  ])("%j → %j", (entrada, esperado) => {
    expect(normalizePath(entrada)).toBe(esperado);
  });
});

describe("isCurrentPath", () => {
  it("a raiz corresponde apenas a si mesma", () => {
    expect(isCurrentPath("/", "/")).toBe(true);
    expect(isCurrentPath("/personagens", "/")).toBe(false);
  });

  it("corresponde ao próprio endereço", () => {
    expect(isCurrentPath("/personagens", "/personagens")).toBe(true);
  });

  it("corresponde a páginas filhas", () => {
    expect(isCurrentPath("/mundo/reinos", "/mundo")).toBe(true);
  });

  it("não confunde prefixos parecidos", () => {
    expect(isCurrentPath("/mundoafora", "/mundo")).toBe(false);
    expect(isCurrentPath("/categoria/magia", "/categorias")).toBe(false);
    expect(isCurrentPath("/categorias", "/categoria/magia")).toBe(false);
  });

  it("marca apenas a categoria atual", () => {
    expect(isCurrentPath("/categoria/magia", "/categoria/magia")).toBe(true);
    expect(isCurrentPath("/categoria/magia", "/categoria/fogo")).toBe(false);
  });
});

describe("articleBreadcrumbs", () => {
  it("monta Início / Seção / Título, sem link no título", () => {
    expect(articleBreadcrumbs("Mintaka Petra", "character")).toEqual([
      { label: "Início", href: "/" },
      { label: "Personagens", href: "/personagens" },
      { label: "Mintaka Petra" },
    ]);
  });

  it("usa a seção que agrupa o tipo", () => {
    expect(articleBreadcrumbs("Magia", "concept")[1]).toEqual({
      label: "Habilidades e conceitos",
      href: "/habilidades-e-conceitos",
    });
  });
});
