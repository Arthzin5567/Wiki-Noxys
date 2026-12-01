import { describe, expect, it } from "vitest";
import { validateWikiLinks } from "./validate-wiki-links.mjs";

function article(id: string, body?: string) {
  return { id, body };
}

describe("validateWikiLinks", () => {
  it("não reporta nada quando todos os links existem", () => {
    const issues = validateWikiLinks([
      article("characters/mintaka-petra.md", "Veja [[Lua]]."),
      article("entities/lua.md", "Veja [[Mintaka Petra]]."),
    ]);

    expect(issues).toEqual([]);
  });

  it("reporta link quebrado com o artigo de origem e o destino", () => {
    const issues = validateWikiLinks([
      article("characters/a.md", "Veja [[Mintaka Petra]]."),
    ]);

    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain("characters/a.md");
    expect(issues[0]).toContain("[[Mintaka Petra]]");
    expect(issues[0]).toContain("/wiki/mintaka-petra");
  });

  it("valida o destino na forma com rótulo [[destino|texto]]", () => {
    const issues = validateWikiLinks([
      article("a.md", "[[b|conheça B]] e [[inexistente|texto]]"),
      article("b.md"),
    ]);

    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain("/wiki/inexistente");
  });

  it("resolve o destino pelo slug, ignorando maiúsculas e acentos", () => {
    const issues = validateWikiLinks([
      article("a.md", "[[AÇÃO]] e [[coração de pedra]]"),
      article("acao.md"),
      article("Coração de Pedra.md"),
    ]);

    expect(issues).toEqual([]);
  });

  it("encontra vários links no mesmo texto", () => {
    const issues = validateWikiLinks([
      article("a.md", "[[x]] [[y]] [[z]]"),
    ]);

    expect(issues).toHaveLength(3);
  });

  it("reporta slugs duplicados de pastas diferentes", () => {
    const issues = validateWikiLinks([
      article("characters/lua.md"),
      article("entities/lua.md"),
    ]);

    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain("Slug duplicado");
    expect(issues[0]).toContain("characters/lua.md");
    expect(issues[0]).toContain("entities/lua.md");
  });

  it("trata corpo ausente como vazio", () => {
    expect(validateWikiLinks([article("a.md", undefined)])).toEqual([]);
  });

  it("não reporta nada para uma coleção vazia", () => {
    expect(validateWikiLinks([])).toEqual([]);
  });

  // O plugin remark ignora [[links]] dentro de código, mas o validador lê o texto
  // bruto e os trata como links reais (falso positivo).
  it.todo("ignora [[links]] dentro de código, como faz o plugin remark");
});
