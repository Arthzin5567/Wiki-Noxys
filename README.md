# Noxys Wiki

Enciclopédia estática do universo fictício **Noxys**: artigos, categorias, infoboxes, índice de conteúdo, links internos e busca local. Os arquivos Markdown são a fonte de verdade do conteúdo; não há backend nem banco de dados.

## Tecnologias

| Tecnologia | Uso |
|---|---|
| [Astro](https://astro.build) 7 | Páginas, layouts, componentes e geração estática |
| TypeScript (modo `strict`) | Lógica e tipagem |
| Markdown | Conteúdo dos artigos |
| Zod | Validação do frontmatter (`src/content.config.ts`) |
| [Pagefind](https://pagefind.app) | Busca local sobre o site gerado |
| Vitest | Testes unitários das funções puras de `src/utils/` |
| CSS convencional | Estilos, com tokens em `src/styles/design-tokens.css` |

Requer **Node.js 22.23.4 ou superior**.

## Como rodar

```bash
npm install
npm run dev       # servidor de desenvolvimento (http://localhost:4321)
npm run check     # diagnósticos Astro/TypeScript
npm test          # testes automatizados (Vitest), execução única
npm run test:watch  # testes em modo contínuo, reexecuta ao salvar
npm run build     # gera dist/ e o índice de busca (Pagefind)
npm run novo -- <tipo> "<Título>"   # cria um artigo a partir de um modelo
npm run preview   # serve o resultado do build
```

A busca só funciona depois do `build`, porque o índice do Pagefind é criado a partir de `dist/`. Para testá-la, use `npm run build` seguido de `npm run preview`.

Antes de cada commit, rode `npm run check && npm test && npm run build`.

## Estrutura

```text
src/
├── components/
│   ├── article/   # cabeçalho, infobox, índice, breadcrumbs, relacionados
│   ├── common/    # cartões, índice de artigos, visualizador de imagens
│   └── layout/    # header, sidebar, rodapé, barra de busca
├── content/articles/   # artigos em Markdown, em subpastas por tipo
├── data/               # cadastro editorial das categorias (categories.ts)
├── layouts/            # MainLayout
├── pages/              # rotas
├── scripts/            # JavaScript de navegador (menu mobile, busca, imagens)
├── styles/             # CSS global e por componente/página
├── utils/              # lógica reutilizável (ver abaixo)
└── content.config.ts   # schema da coleção
scripts/                # utilitários de linha de comando (criação de artigos)
templates/articles/     # modelos de artigo, um por tipo
public/                 # fontes, ícones e imagens servidos diretamente
```

### Utilitários (`src/utils/`)

| Arquivo | Responsabilidade |
|---|---|
| `article-types.ts` | Lista dos tipos de artigo e seus nomes (singular/plural); schema, navegação e rótulos derivam dela |
| `articles.ts` | Único ponto de acesso aos artigos publicados (exclui `draft: true`) |
| `categories.ts` | Agrupa artigos por categoria, combina com o cadastro editorial, valida e monta as URLs |
| `navigation.ts` | Seções da wiki (sidebar, home, breadcrumbs, páginas de índice) e detecção da página atual |
| `format.ts` | Formatação de contagens, listas de títulos e capitalização |
| `slugify.mjs` | Geração de slugs |
| `remark-wiki-links.mjs` | Plugin Remark que transforma `[[links]]` em links HTML |
| `validate-wiki-links.mjs` | Avisa no build sobre links internos quebrados e slugs duplicados |

## Escrevendo artigos

### Criar um artigo novo

```bash
npm run novo -- character "Mintaka Petra"
```

Tipos aceitos: `character`, `creature`, `entity`, `realm`, `province`, `organization`, `concept`, `ability`. O comando cria `src/content/articles/<pasta>/<slug>.md` a partir de `templates/articles/<tipo>.md`, já como rascunho (`draft: true`, o artigo não aparece no site), e recusa títulos cujo endereço já exista. Os modelos são arquivos comuns e podem ser editados. Ao terminar de escrever, troque `draft` para `false` e apague as seções e campos que não usou.

### Estrutura de um artigo

Cada artigo é um arquivo `.md` em `src/content/articles/`. A subpasta organiza os arquivos, mas **o tipo vem do frontmatter** e a URL usa apenas o nome do arquivo: `characters/mintaka-petra.md` vira `/wiki/mintaka-petra`. Por isso, nomes de arquivo devem ser únicos em toda a coleção.

```md
---
title: "Mintaka Petra"
description: "Descrição resumida, usada em cartões e na busca."
type: "character"        # character | creature | entity | location | organization | concept | ability
aliases:
  - "Mintaka"
categories:
  - "Nobreza"
featured: false          # destaque na página inicial
draft: false             # true oculta o artigo de todo o site
updatedAt: 2026-11-30    # opcional; alimenta "Atualizados recentemente"
infobox:
  image:
    src: "/images/characters/mintaka-petra.png"
    alt: "Descrição da imagem"
    variants:            # opcional: versões alternativas da imagem
      - label: "Infância"
        src: "/images/characters/mintaka-petra-crianca.png"
  sections:
    - title: "Informações gerais"
      fields:
        - label: "Espécie"
          value: "Noxyana"
---

## Introdução

Texto do artigo.
```

- **Locais:** reinos usam `location: { kind: "realm" }` e aparecem em `/mundo/reinos`. Províncias usam `kind: "province"` com `parentRealm`.
- **Links internos:** `[[Mintaka Petra]]` ou `[[mintaka-petra|texto do link]]`. Links para artigos inexistentes **ou ainda em rascunho** geram aviso no build e levam à página 404; por isso, enquanto o artigo de destino for rascunho, escreva o nome como texto simples e transforme em link quando ele for publicado.
- **Notas de revisão:** pontos a conferir podem ficar em comentários HTML no próprio Markdown (`<!-- Nota de revisão: ... -->`); eles não aparecem no site.
- **Imagens:** coloque os arquivos em `public/images/` e referencie com caminho iniciado por `/`. Em imagens do corpo, o texto entre aspas após o caminho vira legenda: `![Alt](/images/x.png "Legenda")`.
- **Categorias:** são texto livre. Cada nome gera uma página em `/categoria/<slug>`; grafias diferentes do mesmo nome ("Magia" e "magia") são tratadas como a mesma categoria. Para dar nome oficial e descrição a uma categoria, cadastre-a em `src/data/categories.ts` (ver abaixo).

## Categorias

As categorias organizam os artigos e podem formar uma **hierarquia**: uma categoria pode ter subcategorias (por exemplo, Reinos → Províncias e Lugares). Tudo é definido em `src/data/categories.ts`:

```ts
export const categoryInfo: CategoryInfo[] = [
  { name: "Reinos", description: "Os reinos de Noxys." },
  { name: "Províncias", parent: "Reinos" },
  { name: "Lugares", parent: "Reinos" },
];
```

- `parent` é o nome de outra categoria cadastrada; cada categoria tem no máximo um pai. A descrição é opcional.
- Um artigo pode estar em quantas categorias quiser, listando-as em `categories`. Um personagem, por exemplo, pode ter uma categoria de organização e outra de cidadania.
- Uma categoria aparece no site quando ela ou alguma subcategoria tem artigos; por isso uma categoria-pai pode servir só para agrupar.
- `/categorias` mostra as categorias de nível superior em cartões (descrição, contagem, divisão por tipo, subcategorias e exemplos) e um índice hierárquico completo. Cada página de categoria mostra o caminho de navegação, as subcategorias e os artigos diretos.
- O nome oficial do cadastro vale para o site inteiro, mesmo que um artigo use outra grafia.
- **Convenção para lugares:** o artigo da província fica em "Províncias", e quem vive nela fica na categoria com o nome da província (ex.: "Crystal").
- **Convenção para organizações** (famílias, grupos, departamentos): o artigo da organização fica na categoria do grupo a que ela pertence (o artigo "Família Dragonring" em "Famílias nobres"), e os integrantes (personagens ou departamentos) ficam na categoria com o nome da própria organização ("Família Dragonring").
- O build avisa sobre categoria usada e não cadastrada (útil para erros de digitação), pai inexistente, ciclos, nomes duplicados e categorias cadastradas que ainda não têm artigos.

## Adicionando um novo tipo de artigo

1. Inclua o tipo em `articleTypes` (`src/utils/article-types.ts`). O schema passa a aceitá-lo.
2. Dê-lhe um nome em `articleTypeLabels` (mesmo arquivo). O TypeScript acusa erro enquanto faltar.
3. Associe-o a uma seção em `src/utils/navigation.ts`. Sem isso, o teste de navegação falha.

## Testes

Os testes ficam ao lado do código que verificam (`src/utils/*.test.ts`) e cobrem as funções puras: `slugify`, `categories`, `article-types`, `navigation`, `format`, `validate-wiki-links` e `remark-wiki-links`.

```bash
npm test             # roda tudo uma vez
npm run test:watch   # reexecuta ao salvar
```

Convenções:

- Um arquivo de teste por módulo, com o mesmo nome (`categories.ts` → `categories.test.ts`).
- Nomes de teste descrevem o comportamento esperado, em português.
- Comportamento ainda não implementado fica registrado com `it.todo(...)`, em vez de ser esquecido.
- Lógica nova que não depende de Astro deve ir para `src/utils/`, para poder ser testada.

## Decisões de arquitetura

- Uma única wiki, site estático, sem backend.
- Markdown puro (sem MDX): o conteúdo não depende dos componentes.
- Coleção única `articles`; categorias editoriais são independentes do tipo.
- Navegação e listagens derivam da coleção, sem listas mantidas à mão.
- JavaScript no navegador apenas onde é necessário (menu mobile, busca, visualizador de imagens).
