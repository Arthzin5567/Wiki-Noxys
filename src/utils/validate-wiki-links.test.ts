import { describe, expect, it } from "vitest";
import {
  assertCharacterPageParents,
  assertUniqueArticleSlugs,
  stripCode,
  validateWikiLinks,
} from "./validate-wiki-links.mjs";

function article(id: string, body?: string) {
  return { id, body };
}

// Evita escrever crases literais dentro dos textos de teste.
const CERCA = "```";
const CERCA_LONGA = "````";
const TIL = "~~~";

function linhas(...partes: string[]) {
  return partes.join("\n");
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

  it("resolve wikilinks entre perfil principal e artigo satélite", () => {
    const issues = validateWikiLinks([
      article("characters/martio-juno.md", "Veja [[Martio Juno — Galeria]]."),
      article("characters/martio-juno-galeria.md", "Volte para [[Martio Juno]]."),
    ]);

    expect(issues).toEqual([]);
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
    const issues = validateWikiLinks([article("a.md", "[[x]] [[y]] [[z]]")]);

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

  describe("links dentro de código", () => {
    it("ignora [[links]] em bloco de código cercado", () => {
      const corpo = linhas(CERCA, "[[inexistente]]", CERCA);

      expect(validateWikiLinks([article("a.md", corpo)])).toEqual([]);
    });

    it("ignora [[links]] em bloco cercado com til", () => {
      const corpo = linhas(TIL, "[[inexistente]]", TIL);

      expect(validateWikiLinks([article("a.md", corpo)])).toEqual([]);
    });

    it("ignora [[links]] em código em linha", () => {
      const corpo = "Use `[[inexistente]]` para criar um link.";

      expect(validateWikiLinks([article("a.md", corpo)])).toEqual([]);
    });

    it("ignora [[links]] em código em linha com crases duplas", () => {
      const corpo = "Use ``[[inexistente]]`` aqui.";

      expect(validateWikiLinks([article("a.md", corpo)])).toEqual([]);
    });

    it("continua validando links fora do código no mesmo texto", () => {
      const corpo = linhas(
        "Antes [[quebrado-antes]].",
        CERCA,
        "[[dentro-do-codigo]]",
        CERCA,
        "Depois [[quebrado-depois]] e `[[em-linha]]`.",
      );

      const issues = validateWikiLinks([article("a.md", corpo)]);

      expect(issues).toHaveLength(2);
      expect(issues[0]).toContain("quebrado-antes");
      expect(issues[1]).toContain("quebrado-depois");
    });
  });
});

describe("assertUniqueArticleSlugs", () => {
  it("aceita artigos com slugs únicos", () => {
    expect(() =>
      assertUniqueArticleSlugs([article("characters/a.md"), article("entities/b.md")]),
    ).not.toThrow();
  });

  it("interrompe a geração quando artigos publicados colidem na mesma rota", () => {
    expect(() =>
      assertUniqueArticleSlugs([article("characters/lua.md"), article("entities/lua.md")]),
    ).toThrow('Slug duplicado "lua": characters/lua.md e entities/lua.md');
  });

  it("inclui slugs de páginas satélite na verificação de colisões", () => {
    expect(() =>
      assertUniqueArticleSlugs([
        article("characters/martio-juno-galeria.md"),
        article("galleries/martio-juno-galeria.md"),
      ]),
    ).toThrow(/Slug duplicado "martio-juno-galeria"/);
  });
});

describe("assertCharacterPageParents", () => {
  const character = (id: string, type: string, parentCharacter?: string) => ({
    id,
    data: { type, parentCharacter },
  });

  it("aceita páginas satélite ligadas a um personagem publicado", () => {
    expect(() =>
      assertCharacterPageParents([
        character("characters/martio-juno.md", "character"),
        character("characters/martio-juno-galeria.md", "character-gallery", "martio-juno"),
      ]),
    ).not.toThrow();
  });

  it("resolve o personagem-pai pelo slug mesmo em subpastas", () => {
    expect(() =>
      assertCharacterPageParents([
        character("characters/martio-juno.md", "character"),
        character("characters/subpages/martio-relationships.md", "character-relationships", "martio-juno"),
      ]),
    ).not.toThrow();
  });

  it("interrompe o build se o personagem principal não existir", () => {
    expect(() =>
      assertCharacterPageParents([
        character("characters/martio-juno-galeria.md", "character-gallery", "martio-juno"),
      ]),
    ).toThrow(/personagem inexistente/);
  });

  it("não aceita outro artigo satélite como personagem principal", () => {
    expect(() =>
      assertCharacterPageParents([
        character("characters/martio-juno-galeria.md", "character-gallery", "martio-juno"),
        character("characters/martio-juno.md", "character-relationships", "algum-personagem"),
      ]),
    ).toThrow(/personagem inexistente/);
  });

  it("não aceita artigo de outro tipo como personagem principal", () => {
    expect(() =>
      assertCharacterPageParents([
        character("creatures/martio-juno.md", "creature"),
        character("characters/martio-juno-galeria.md", "character-gallery", "martio-juno"),
      ]),
    ).toThrow(/personagem inexistente/);
  });
});

describe("stripCode", () => {
  it("mantém texto sem código", () => {
    expect(stripCode("Texto [[lua]] simples.")).toBe("Texto [[lua]] simples.");
  });

  it("remove o bloco cercado, inclusive a linha de linguagem", () => {
    const resultado = stripCode(
      linhas("antes", CERCA + "md", "[[x]]", CERCA, "depois"),
    );

    expect(resultado).toBe("antes\ndepois");
  });

  it("só fecha o bloco com cerco do mesmo tipo e tamanho igual ou maior", () => {
    const resultado = stripCode(
      linhas(
        CERCA_LONGA,
        CERCA,
        "[[ainda-dentro]]",
        CERCA,
        CERCA_LONGA,
        "[[fora]]",
      ),
    );

    expect(resultado).toBe("[[fora]]");
  });

  it("trata bloco sem fechamento como código até o fim do texto", () => {
    const resultado = stripCode(linhas("antes", CERCA, "[[x]]", "[[y]]"));

    expect(resultado).toBe("antes");
  });

  it("não confunde crases soltas com código em linha", () => {
    expect(stripCode("uma ` solta e [[lua]]")).toBe("uma ` solta e [[lua]]");
  });
});
