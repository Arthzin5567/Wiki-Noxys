import { describe, expect, it } from "vitest";
import { getArticleSlug, slugify } from "./slugify.mjs";

describe("slugify", () => {
  it.each([
    ["Artigos de teste", "artigos-de-teste"],
    ["Mintaka Petra", "mintaka-petra"],
    ["Ação", "acao"],
    ["Coração de Pedra", "coracao-de-pedra"],
    ["  espaços   extras  ", "espacos-extras"],
    ["Habilidades & Conceitos", "habilidades-conceitos"],
    ["Capítulo 2: A Queda", "capitulo-2-a-queda"],
  ])("converte %j em %j", (entrada, esperado) => {
    expect(slugify(entrada)).toBe(esperado);
  });

  it("trata maiúsculas e minúsculas como o mesmo slug", () => {
    expect(slugify("Magia")).toBe(slugify("magia"));
  });

  it("não deixa hífens nas pontas", () => {
    expect(slugify("--abc--")).toBe("abc");
    expect(slugify("!abc!")).toBe("abc");
  });

  it("é idempotente: aplicar duas vezes não muda o resultado", () => {
    for (const texto of ["Artigos de teste", "Ação & Reação", "  x  y  "]) {
      expect(slugify(slugify(texto))).toBe(slugify(texto));
    }
  });

  it("retorna string vazia quando não sobra nenhum caractere válido", () => {
    expect(slugify("")).toBe("");
    expect(slugify("???")).toBe("");
  });

  it("limitação conhecida: escritas não latinas resultam em slug vazio", () => {
    expect(slugify("魔法")).toBe("");
  });
});

describe("getArticleSlug", () => {
  it.each([
    ["characters/mintaka-petra.md", "mintaka-petra"],
    ["characters/Mintaka Petra.md", "mintaka-petra"],
    ["locations/reinos/reino-de-teste.md", "reino-de-teste"],
    ["characters/ação.md", "acao"],
    ["concepts/magia.mdx", "magia"],
    ["NOME.MD", "nome"],
    ["sem-pasta.md", "sem-pasta"],
  ])("usa só o nome do arquivo: %j → %j", (id, esperado) => {
    expect(getArticleSlug(id)).toBe(esperado);
  });

  it("gera o mesmo slug para arquivos homônimos em pastas diferentes", () => {
    // É por isso que validateWikiLinks precisa avisar sobre slugs duplicados.
    expect(getArticleSlug("characters/lua.md")).toBe(
      getArticleSlug("entities/lua.md"),
    );
  });
});
