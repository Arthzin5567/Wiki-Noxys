import { describe, expect, it } from "vitest";
import { isIndexableArticle, isPublishedArticle } from "./article-visibility";

describe("visibilidade de artigos", () => {
  it.each([
    [{ draft: false }, true],
    [{ draft: true }, false],
    [{}, true],
  ])("determina se o artigo pode ter rota pública: %o", (data, expected) => {
    expect(isPublishedArticle(data)).toBe(expected);
  });

  it.each([
    [{ draft: false }, true],
    [{ draft: true }, false],
    [{ draft: false, parentCharacter: "martio-juno" }, false],
    [{ draft: true, parentCharacter: "martio-juno" }, false],
  ])("mantém satélites fora dos índices gerais: %o", (data, expected) => {
    expect(isIndexableArticle(data)).toBe(expected);
  });
});
