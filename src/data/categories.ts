import type { CategoryInfo } from "../utils/categories";

/**
 * Cadastro editorial das categorias.
 *
 * Cada categoria usada nos artigos pode ter aqui um nome oficial (grafia
 * correta) e uma descrição, exibidos na página de categorias e no topo da
 * página de cada categoria. Uma categoria sem cadastro continua funcionando,
 * mas o build avisa, o que ajuda a perceber erros de digitação.
 */
export const categoryInfo: CategoryInfo[] = [
  {
    name: "Artigos de teste",
    description:
      "Artigos temporários usados para validar a estrutura da wiki. Serão removidos quando houver conteúdo real.",
  },
];
