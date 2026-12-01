import { describe, expect, it } from "vitest";
import { formatCount } from "./format";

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
