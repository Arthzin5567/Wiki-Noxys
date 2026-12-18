import type { CategoryInfo } from "../utils/categories";

/**
 * Cadastro editorial das categorias.
 *
 * Cada categoria usada nos artigos pode ter aqui:
 *  - `name`: nome oficial, com a grafia que aparece no site;
 *  - `description`: texto exibido na página de categorias (opcional);
 *  - `parent`: nome da categoria-pai, para formar subcategorias (opcional).
 *
 * O `parent` precisa ser o nome de outra categoria cadastrada aqui. Uma
 * categoria só aparece no site quando ela, ou alguma subcategoria, tem
 * artigos; por isso uma categoria-pai pode servir apenas para agrupar.
 *
 * Categorias usadas nos artigos e ausentes daqui continuam funcionando, no
 * nível superior, mas o build avisa, o que ajuda a perceber erros de digitação.
 *
 * Convenção para organizações (famílias, grupos, departamentos):
 *  - o artigo da organização fica na categoria do grupo a que ela pertence
 *    (ex.: o artigo "Família Dragonring" fica em "Famílias nobres");
 *  - os integrantes (personagens ou departamentos) ficam na categoria com o
 *    nome da própria organização (ex.: "Família Dragonring").
 *
 * A mesma ideia vale para lugares: o artigo da província fica em "Províncias", e
 * quem vive nela fica na categoria com o nome da província (ex.: "Crystal").
 */
export const categoryInfo: CategoryInfo[] = [
  {
    name: "Artigos de teste",
    description:
      "Artigos temporários usados para validar a estrutura da wiki. Serão removidos quando houver conteúdo real.",
  },

  // Estrutura geral
  { name: "Mundo" },
  { name: "Personagens" },

  // Reinos e sua divisão territorial
  { name: "Reinos" },
  { name: "Províncias", parent: "Reinos" },
  { name: "Lugares", parent: "Reinos" },
  // Cidadãos e residentes de uma província ficam na categoria com o nome dela
  { name: "Crystal", parent: "Províncias" },

  // Organizações
  { name: "Organizações" },

  { name: "Famílias nobres", parent: "Organizações" },
  { name: "Família Supernova", parent: "Famílias nobres" },
  { name: "Família Dragonring", parent: "Famílias nobres" },
  { name: "Família Dinossar", parent: "Famílias nobres" },
  { name: "Família Petra", parent: "Famílias nobres" },
  { name: "Família Lux Starr", parent: "Famílias nobres" },

  { name: "Black Star", parent: "Organizações" },
  { name: "Eclipse", parent: "Organizações" },

  { name: "Guarda Real", parent: "Organizações" },
  { name: "Departamento de Pesquisa Mágica", parent: "Guarda Real" },
  { name: "Departamento Provincial", parent: "Guarda Real" },
  { name: "Departamento Municipal", parent: "Guarda Real" },
  { name: "Departamento do Castelo", parent: "Guarda Real" },
];
