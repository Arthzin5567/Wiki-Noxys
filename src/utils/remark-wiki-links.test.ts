import { describe, expect, it } from "vitest";
import { remarkWikiLinks } from "./remark-wiki-links.mjs";

// Árvores mínimas no formato mdast, sem precisar de um parser Markdown.
const text = (value: string) => ({ type: "text", value });
const link = (url: string, label: string) => ({
  type: "link",
  url,
  children: [text(label)],
});
const paragraph = (...children: unknown[]) => ({ type: "paragraph", children });
const root = (...children: unknown[]) => ({ type: "root", children });

function transform(tree: ReturnType<typeof root>) {
  remarkWikiLinks()(tree);
  return tree;
}

describe("remarkWikiLinks", () => {
  it("converte [[Destino]] em link usando o destino como rótulo", () => {
    const tree = transform(root(paragraph(text("Veja [[Mintaka Petra]]."))));

    expect(tree.children).toEqual([
      paragraph(
        text("Veja "),
        link("/wiki/mintaka-petra", "Mintaka Petra"),
        text("."),
      ),
    ]);
  });

  it("usa o rótulo personalizado de [[destino|rótulo]]", () => {
    const tree = transform(
      root(paragraph(text("[[mintaka-petra|conheça Mintaka]]"))),
    );

    expect(tree.children).toEqual([
      paragraph(link("/wiki/mintaka-petra", "conheça Mintaka")),
    ]);
  });

  it("ignora espaços ao redor do separador", () => {
    const tree = transform(root(paragraph(text("[[ lua | a Lua ]]"))));

    expect(tree.children).toEqual([paragraph(link("/wiki/lua", "a Lua"))]);
  });

  it("usa o destino quando o rótulo está vazio", () => {
    const tree = transform(root(paragraph(text("[[lua|]]"))));

    expect(tree.children).toEqual([paragraph(link("/wiki/lua", "lua"))]);
  });

  it("converte vários links no mesmo texto", () => {
    const tree = transform(root(paragraph(text("[[a]] e [[b]]"))));

    expect(tree.children).toEqual([
      paragraph(link("/wiki/a", "a"), text(" e "), link("/wiki/b", "b")),
    ]);
  });

  it("gera o slug do destino sem acentos", () => {
    const tree = transform(root(paragraph(text("[[Coração de Pedra]]"))));

    expect(tree.children).toEqual([
      paragraph(link("/wiki/coracao-de-pedra", "Coração de Pedra")),
    ]);
  });

  it("preserva como texto wikilinks cujo destino não gera slug", () => {
    const tree = transform(root(paragraph(text("[[???|rótulo]]"))));

    expect(tree.children).toEqual([paragraph(text("[[???|rótulo]]"))]);
  });

  it("percorre elementos aninhados, como ênfase", () => {
    const tree = transform(
      root(paragraph({ type: "emphasis", children: [text("[[lua]]")] })),
    );

    expect(tree.children).toEqual([
      paragraph({ type: "emphasis", children: [link("/wiki/lua", "lua")] }),
    ]);
  });

  it("não altera texto sem wikilinks", () => {
    const tree = transform(root(paragraph(text("Texto [simples] sem links."))));

    expect(tree.children).toEqual([
      paragraph(text("Texto [simples] sem links.")),
    ]);
  });

  it("não altera o conteúdo de links já existentes", () => {
    const existente = link("https://exemplo.com", "[[lua]]");
    const tree = transform(root(paragraph(existente)));

    expect(tree.children).toEqual([
      paragraph(link("https://exemplo.com", "[[lua]]")),
    ]);
  });

  it("não altera código em linha", () => {
    const codigo = { type: "inlineCode", value: "[[lua]]" };
    const tree = transform(root(paragraph(codigo)));

    expect(tree.children).toEqual([
      paragraph({ type: "inlineCode", value: "[[lua]]" }),
    ]);
  });
});
