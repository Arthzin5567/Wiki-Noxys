import { describe, expect, it } from "vitest";
import {
  articleTypeLabels,
  articleTypes,
  formatTypeBreakdown,
  type ArticleType,
} from "./article-types";

function artigos(...tipos: ArticleType[]) {
  return tipos.map((type) => ({ data: { type } }));
}

describe("articleTypeLabels", () => {
  it.each(articleTypes)("o tipo %s tem singular e plural distintos", (tipo) => {
    const { singular, plural } = articleTypeLabels[tipo];

    expect(singular).not.toBe("");
    expect(plural).not.toBe(singular);
  });

  it("não tem rótulos para tipos que não existem", () => {
    expect(Object.keys(articleTypeLabels).sort()).toEqual(
      [...articleTypes].sort(),
    );
  });
});

describe("formatTypeBreakdown", () => {
  it("retorna vazio quando não há artigos", () => {
    expect(formatTypeBreakdown([])).toBe("");
  });

  it("usa o singular para um artigo", () => {
    expect(formatTypeBreakdown(artigos("character"))).toBe("1 personagem");
  });

  it("agrupa por tipo e usa o plural quando há vários", () => {
    expect(
      formatTypeBreakdown(artigos("character", "character", "location")),
    ).toBe("2 personagens · 1 local");
  });

  it("segue a ordem de articleTypes, não a ordem dos artigos", () => {
    expect(
      formatTypeBreakdown(artigos("ability", "location", "character")),
    ).toBe("1 personagem · 1 local · 1 habilidade");
  });

  it("omite os tipos sem artigos", () => {
    expect(formatTypeBreakdown(artigos("concept"))).toBe("1 conceito");
  });
});
