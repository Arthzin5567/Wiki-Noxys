import { describe, expect, it } from "vitest";
import { capitalize, formatCount, summarizeTitles } from "./format";

describe("formatCount", () => {
  it("usa o singular apenas para 1", () => {
    expect(formatCount(1, "artigo", "artigos")).toBe("1 artigo");
  });

  it.each([0, 2, 10])("usa o plural para %i", (quantidade) => {
    expect(formatCount(quantidade, "artigo", "artigos")).toBe(
      `${quantidade} artigos`,
    );
  });

  it("aceita rótulos compostos", () => {
    expect(formatCount(1, "artigo encontrado", "artigos encontrados")).toBe(
      "1 artigo encontrado",
    );
  });
});

describe("capitalize", () => {
  it.each([
    ["personagem", "Personagem"],
    ["organização", "Organização"],
    ["Já maiúscula", "Já maiúscula"],
    ["étnico", "Étnico"],
    ["", ""],
  ])("%j → %j", (entrada, esperado) => {
    expect(capitalize(entrada)).toBe(esperado);
  });
});

describe("summarizeTitles", () => {
  it("retorna vazio para lista vazia", () => {
    expect(summarizeTitles([])).toBe("");
  });

  it("mantém um único título", () => {
    expect(summarizeTitles(["Lua"])).toBe("Lua");
  });

  it("junta dois títulos com 'e'", () => {
    expect(summarizeTitles(["Lua", "Sol"])).toBe("Lua e Sol");
  });

  it("junta três títulos com vírgulas e 'e'", () => {
    expect(summarizeTitles(["Lua", "Sol", "Mar"])).toBe("Lua, Sol e Mar");
  });

  it("resume o excedente com 'e mais N'", () => {
    expect(summarizeTitles(["A", "B", "C", "D"])).toBe("A, B, C e mais 1");
    expect(summarizeTitles(["A", "B", "C", "D", "E", "F"])).toBe(
      "A, B, C e mais 3",
    );
  });

  it("respeita um limite personalizado", () => {
    expect(summarizeTitles(["A", "B", "C"], 2)).toBe("A, B e mais 1");
  });
});
