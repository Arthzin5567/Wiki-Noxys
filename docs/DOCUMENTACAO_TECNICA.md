# Noxys Wiki — Documentação Técnica

> Referência do estado atual do projeto. Atualizada em 18/12/2026 após a importação das fichas e ilustrações da pasta temporária `Conteúdo`, a ampliação dos testes de caixa preta e a validação do build.
>
> Para instruções de uso rápido (instalar, rodar, escrever artigos), consulte o `README.md`. Este documento registra a arquitetura, as decisões e o estado de validação.

## Sumário

1. [Visão geral](#1-visão-geral)
2. [Ambiente e comandos](#2-ambiente-e-comandos)
3. [Tecnologias](#3-tecnologias)
4. [Arquitetura de conteúdo](#4-arquitetura-de-conteúdo)
5. [Rotas e navegação](#5-rotas-e-navegação)
6. [Wikilinks](#6-wikilinks)
7. [Busca com Pagefind](#7-busca-com-pagefind)
8. [Componentes e layouts](#8-componentes-e-layouts)
9. [Navegação mobile](#9-navegação-mobile)
10. [CSS e identidade visual](#10-css-e-identidade-visual)
11. [Imagens, ícones e fontes](#11-imagens-ícones-e-fontes)
12. [Configuração](#12-configuração)
13. [Testes automatizados](#13-testes-automatizados)
14. [Git e repositório](#14-git-e-repositório)
15. [Estado de validação](#15-estado-de-validação)
16. [Decisões de arquitetura](#16-decisões-de-arquitetura)
17. [Limitações conhecidas e próximas tarefas](#17-limitações-conhecidas-e-próximas-tarefas)
18. [Boas práticas para continuidade](#18-boas-práticas-para-continuidade)

---

## 1. Visão geral

**Noxys Wiki** é um site pessoal em formato de wiki, dedicado a um único universo ficcional: Noxys. Reproduz padrões de wikis de animes, mangás e séries: artigos individuais, categorias, infoboxes, índice de conteúdo, links internos, busca e páginas de navegação.

O projeto é local e não tem publicação pública planejada. É um **site estático**, sem backend, banco de dados, contas, edição pelo navegador ou comentários. Os arquivos Markdown são a fonte de verdade do conteúdo.

### Ordem de trabalho acordada

1. Estrutura e arquitetura.
2. Identidade visual e refinamento da interface.
3. Inserção e organização dos textos e imagens do universo.

O desenvolvimento é feito em etapas pequenas, com validação frequente e explicação das decisões. O objetivo inclui compreender Astro, TypeScript e a arquitetura adotada, além de obter código funcional.

## 2. Ambiente e comandos

### Ambiente registrado

- Arch Linux x86_64, KDE Plasma, Visual Studio Code.
- Node.js `v26.13.1`, npm `12.2.3`, Git `2.56.1` (versões registradas no histórico; podem ter sido atualizadas).
- Astro `7.4.13`, TypeScript `6.0.3`, Pagefind `1.6.0`, Vitest `5.1.2`.
- Requisito mínimo declarado pelo Astro 7: Node.js `22.23.4` ou superior.

O projeto fica no workspace local do repositório. Fluxo habitual: um terminal com `npm run dev` e outro para verificações, testes, build e Git.

### Comandos

| Comando | Função |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (`http://localhost:4321`; muda de porta se ocupada) |
| `npm run check` | Diagnósticos Astro/TypeScript (`astro check`) |
| `npm test` | Testes automatizados, execução única |
| `npm run test:integration` | `astro check`, build completo e Vitest |
| `npm run test:blackbox` | Build e smoke tests das páginas, imagens e busca |
| `npm run test:watch` | Testes em modo contínuo |
| `npm run build` | Gera `dist/` e o índice Pagefind |
| `npm run preview` | Serve o resultado do build |
| `npm run novo -- <tipo> "<Título>"` | Cria um artigo novo, como rascunho, a partir de um modelo |

**Rotina antes de cada commit:** `npm run test:integration && npm run test:blackbox`.

**Pagefind:** o índice é criado pelo `build`. Para testar a busca, execute `npm run build` e depois `npm run preview`; o servidor de desenvolvimento não gera o índice.

## 3. Tecnologias

| Tecnologia | Responsabilidade |
|---|---|
| Astro 7 | Páginas, layouts, componentes, coleções de conteúdo e geração estática |
| TypeScript (`strict`) | Lógica, tipagem e validação |
| Markdown | Conteúdo dos artigos (sem MDX) |
| Zod (via `astro/zod`) | Validação do frontmatter |
| Remark | Plugin próprio para wikilinks |
| Pagefind | Busca local sobre o site gerado |
| Vitest | Testes unitários das funções puras e testes de integração do gerador de artigos |
| CSS convencional | Estilos, com variáveis em `design-tokens.css` (sem Tailwind) |

**Por que Astro:** gera HTML estático, tem coleções de conteúdo com schema, e permite JavaScript no navegador só onde necessário.

**Por que Markdown puro:** mantém os textos independentes dos componentes visuais e fáceis de migrar.

**Sem backend:** o site é consumido localmente; não há requisito de contas, edição online ou persistência além dos arquivos.

## 4. Arquitetura de conteúdo

Os artigos ficam em `src/content/articles/`, em subpastas por tipo (`characters/`, `locations/` etc.). A subpasta serve para organização; **o tipo vem do frontmatter**, e a URL usa só o nome do arquivo (`characters/mintaka-petra.md` → `/wiki/mintaka-petra`). Nomes de arquivo devem ser únicos em toda a coleção; slugs duplicados entre artigos publicados interrompem a geração de rotas.

### Criação de artigos

`scripts/new-article.mjs` cria arquivos a partir de `templates/articles/<tipo>.md`. Além dos tipos principais, aceita `character-gallery`, `character-relationships` e `character-abilities`, com `--parent <slug-do-personagem>` obrigatório. O artigo nasce como rascunho (`draft: true`), e o script valida que o personagem principal existe, recusa slug repetido e falha para tipo desconhecido ou título que não gere slug. As páginas satélite têm rota própria, são omitidas de índices, categorias e recomendações gerais e são exibidas como links no perfil principal.

### Estado do conteúdo

As fichas recebidas em `Conteúdo/` foram comparadas com os artigos existentes. Foram completados e publicados os artigos de Sir Gawain Supernova, Martio Juno, Mintaka Petra, Orion Dragonring e Tainan Airuman; foi criado o artigo de Crystal. O material de Tsuki Draco, Mördare, Sir Nero Blaffarde e Sir Pterqual Dinossar já estava representado nos artigos correspondentes. As técnicas de Sírius foram incorporadas ao artigo dele, que permanece como rascunho por faltar uma ficha biográfica. As ilustrações JPG/PNG foram copiadas para `public/images/characters/`, reduzidas a no máximo 1800 px no lado maior e organizadas em galerias satélite; os infoboxes usam imagens Idle e, quando necessário, Concepts. Os originais permanecem intactos em `Conteúdo/`; o arquivo-fonte `.kra` de Orion continua apenas na pasta de entrada.

O PDF de técnicas de Orion é digitalizado, sem camada de texto. As duas páginas foram lidas visualmente e suas informações foram incorporadas. O conto “Martio e o Lobo” termina no meio de uma frase na cópia recebida e não foi incluído no site. A pasta de entrada foi mantida intacta.

**Links entre artigos:** o validador de wikilinks só enxerga artigos publicados. Um link para um rascunho gera aviso no build e leva à página 404; por isso, enquanto o destino for rascunho, o nome é escrito como texto simples, e o link é acrescentado quando o artigo for publicado.

### Tipos de artigo

Definidos em um só lugar, `src/utils/article-types.ts`:

`character`, `character-gallery`, `character-relationships`, `character-abilities`, `creature`, `entity`, `location`, `organization`, `concept`, `ability`.

O schema, a navegação e os rótulos do cabeçalho derivam dessa lista. Para criar um tipo: incluí-lo em `articleTypes`, dar-lhe nome em `articleTypeLabels` (o TypeScript acusa se faltar) e associá-lo a uma seção em `navigation.ts` (um teste falha se faltar).

### Schema da coleção (`src/content.config.ts`)

| Campo | Tipo | Observação |
|---|---|---|
| `title`, `description` | string | Obrigatórios |
| `type` | enum de `articleTypes` | Obrigatório |
| `parentCharacter` | slug | Opcional; obrigatório em páginas satélite e usado para ligar o artigo ao perfil principal |
| `gallery` | lista de `{ src, alt, caption }` | Opcional; usada apenas em galerias publicadas de personagens, que exigem ao menos uma imagem |
| `location` | `{ kind: "realm" }` ou `{ kind: "province", parentRealm }` | Opcional; reinos aparecem em `/mundo/reinos` |
| `aliases` | string[] | Padrão `[]`; exibidos no cabeçalho e pesquisáveis |
| `categories` | string[] | Padrão `[]`; texto livre |
| `infobox` | objeto | Opcional (ver abaixo) |
| `updatedAt` | data | Opcional; alimenta "Atualizados recentemente" |
| `featured` | boolean | Padrão `false`; destaque na home |
| `draft` | boolean | Padrão `false`; `true` oculta o artigo de todo o site |

### Texto dos artigos

`src/styles/article/article-content.css` define a tipografia do corpo do artigo (classe `.article-content` no `<article>`): títulos `h2` a `h4`, parágrafos, listas, tabelas em Markdown, citações, links e código em linha.

### Convenção editorial para personagens

O modelo `templates/articles/character.md` oferece uma ficha inicial e seções de aparência, personalidade, história, habilidades e poderes, relações, curiosidades e referências. O modelo é flexível: remova seções sem informação disponível. Conteúdo extenso de galeria, relacionamentos e habilidades pode ser extraído para tipos satélite (`character-gallery`, `character-relationships`, `character-abilities`). `getPublishedArticles()` retorna perfis e artigos regulares para índices, categorias e recomendações; `getAllPublishedArticles()` também inclui páginas satélite e alimenta rotas e validação de links. `CharacterSubpages.astro` gera os links de ida e retorno. A galeria usa `ImageGallery.astro` e o visualizador geral. A estrutura foi comparada a wikis de personagens como Asta, Goku, Noelle Silva e Naruto Uzumaki, que separam ficha, biografia e poderes.

### Infobox

- `image`: caminho em string, ou objeto `{ src, alt?, variants[] }`. Cada variante tem `label`, `src` e `alt?`; o seletor de variantes troca a imagem da infobox. Nos perfis de personagem, priorize `Idle` como imagem principal e `Concept` nas variantes.
- `sections[]`: grupos com `title` e `fields[]` (`label`, `value`).
- `fields[]`: campos soltos, mantidos por compatibilidade (usados quando não há `sections`).

### Categorias

Categorias organizam os artigos e formam uma **hierarquia** (árvore: cada categoria tem no máximo um pai). Um artigo pode estar em várias categorias, o que permite classificações cruzadas (por exemplo, um personagem em uma categoria de organização e em outra de cidadania). O nome gera uma página em `/categoria/<slug>`; grafias que produzem o mesmo slug ("Magia" e "magia") formam uma única categoria. Categorias de slug vazio são ignoradas. A lógica está em `src/utils/categories.ts`.

### Cadastro editorial de categorias

`src/data/categories.ts` guarda, para cada categoria, o **nome oficial**, uma **descrição** (opcional) e o **pai** (opcional, pelo nome). Regras:

- Uma categoria aparece no site quando ela **ou alguma subcategoria** tem artigos; assim, categorias-pai podem servir só para agrupar. Categorias cadastradas sem artigos em toda a subárvore ficam ocultas.
- O nome oficial vale para todo o site, mesmo que um artigo use outra grafia. Categorias usadas nos artigos e ausentes do cadastro funcionam no nível superior.
- Pai inexistente, autorreferência e ciclos são ignorados na construção (um ciclo perde o pai da primeira categoria do cadastro) e relatados nos avisos.
- Cada categoria expõe `articles` (diretos) e `allArticles` (da categoria e de todas as subcategorias, sem repetição). Contagens, divisão por tipo e exemplos usam `allArticles`.
- `getCategories()` (em `articles.ts`) combina artigos e cadastro. Home e sidebar listam só as categorias de nível superior; `/categorias` e as páginas de categoria dão acesso às demais.

O build imprime **avisos de categorias** (`validateCategories`): nome duplicado, pai inexistente, categoria pai de si mesma, ciclo, categoria usada e não cadastrada (possível erro de digitação) e, em uma única linha, as categorias cadastradas que ainda não têm artigos.

### Convenção para organizações

Famílias nobres, grupos e departamentos são artigos do tipo `organization`. O artigo da organização fica na categoria do grupo a que ela pertence (por exemplo, o artigo "Família Dragonring" em "Famílias nobres"); os integrantes (personagens ou departamentos) ficam na categoria com o nome da própria organização ("Família Dragonring"). Assim, a página de cada categoria de organização lista os seus integrantes, e a categoria-pai lista as organizações.

Hierarquia cadastrada: Organizações → Famílias nobres (Família Dragonring, Família Dinossar, Família Petra, Família Lux Starr), Black Star, Eclipse e Guarda Real (Departamento de Pesquisa Mágica, Departamento Provincial, Departamento Municipal, Departamento do Castelo).

A mesma convenção vale para lugares: o artigo da província fica em "Províncias", e quem vive nela fica na categoria com o nome da província (ex.: "Crystal", em Reinos → Províncias).

## 5. Rotas e navegação

| Rota | Arquivo | Conteúdo |
|---|---|---|
| `/` | `pages/index.astro` | Boas-vindas, destaques, recentes, seções com contagem e categorias |
| `/personagens` | `pages/personagens/index.astro` | Índice de `character` |
| `/bestiario` | `pages/bestiario/index.astro` | Índice de `creature` |
| `/entidades` | `pages/entidades/index.astro` | Índice de `entity` |
| `/organizacoes` | `pages/organizacoes/index.astro` | Índice de `organization` |
| `/habilidades-e-conceitos` | `pages/habilidades-e-conceitos/index.astro` | Índice de `ability` e `concept` |
| `/mundo` | `pages/mundo/index.astro` | Portal do mundo (hoje, link para Reinos) |
| `/mundo/reinos` | `pages/mundo/reinos/index.astro` | Artigos `location` com `kind: "realm"` |
| `/categorias` | `pages/categorias/index.astro` | Vitrine das categorias de nível superior (descrição, contagem, divisão por tipo, subcategorias, exemplos) e índice hierárquico completo |
| `/categoria/[slug]` | `pages/categoria/[slug].astro` | Caminho de navegação, descrição, subcategorias e artigos da categoria |
| `/wiki/[...slug]` | `pages/wiki/[...slug].astro` | Artigo |
| `/busca` | `pages/busca.astro` | Resultados de pesquisa |
| `/sobre` | `pages/sobre.astro` | Apresentação da wiki, organização e como explorar |
| qualquer endereço inexistente | `pages/404.astro` | Página 404 com pesquisa e atalhos (gera `404.html`) |

**Adiada por decisão:** `/mundo/lore` (o conceito de Lore será definido em versão futura).

### Navegação centralizada

`src/utils/navigation.ts` define as seções (Personagens, Bestiário, Entidades, Organizações, Habilidades e conceitos, Mundo) com nome, endereço, descrição, tipos e substantivo de contagem. Sidebar, home, breadcrumbs e páginas de índice leem dali. `sectionForType` falha no build se um tipo não tiver seção. `normalizePath` e `isCurrentPath` decidem qual link recebe `aria-current="page"`.

### Páginas de índice

`ArticleIndex.astro` lista artigos publicados por `types`, em ordem alfabética, com um `filter` opcional (usado em Reinos) e contagem pluralizada.

### Página de artigo

Ordem: breadcrumbs (com o tipo como link) → cabeçalho (tipo, título, descrição, aliases, categorias como links) → infobox → índice → texto ou galeria → navegação de páginas satélite → visualizador de imagens → artigos relacionados (artigos principais que compartilham categorias, até 5).

## 6. Wikilinks

Sintaxe: `[[Destino]]` ou `[[destino|texto do link]]`. O destino é convertido em slug (sem acentos, minúsculas, hífens), portanto `[[Coração de Pedra]]` aponta para `/wiki/coracao-de-pedra`.

- **Plugin** (`src/utils/remark-wiki-links.mjs`): transforma os links durante o processamento do Markdown. Não altera conteúdo dentro de links, referências de link ou código em linha. Registrado em `astro.config.mjs`.
- **Validador** (`src/utils/validate-wiki-links.mjs`): executado no build; imprime avisos para referências quebradas e interrompe a geração quando há slugs duplicados. Ignora blocos de código cercados (``` ou ~~~) e código em linha, como o plugin. Não trata blocos indentados com quatro espaços.
- O artigo de teste referencia `[[Mintaka Petra]]`, que não existe; os dois avisos correspondentes no build são esperados.

## 7. Busca com Pagefind

- O build roda `astro build && pagefind --site dist`. O Pagefind só indexa páginas com `data-pagefind-body`; hoje, as de artigo.
- Em `pages/wiki/[...slug].astro`, o `<main>` tem `data-pagefind-body`; os artigos relacionados ficam em `data-pagefind-ignore`.
- **Aliases:** aparecem no cabeçalho como "Também conhecido como: …", dentro de um `<span data-pagefind-meta="aliases">`. O texto fica visível e, portanto, indexado. Os rótulos "Também conhecido como:" e "Categorias:" usam `data-pagefind-ignore` para não poluir a busca.
- **Página `/busca`:** `src/scripts/page-search.ts` lê `?q=`, importa `/pagefind/pagefind.js` dinamicamente (com `/* @vite-ignore */`, pois é um caminho público gerado no build e não um módulo do código-fonte) e monta os resultados com título, trecho e link. Trata consulta vazia, ausência de resultados e falhas. Os destaques `<mark>` do Pagefind são reconstruídos como nós DOM; outras tags e atributos do trecho não são inseridos como HTML.

### Testes manuais da busca

Após `npm run build && npm run preview`: pesquisar por título, por termo do corpo e por alias; conferir consulta vazia e termo sem resultado.

## 8. Componentes e layouts

```text
src/components/
├── article/   ArticleHeader, Breadcrumbs, InfoBox, RelatedArticles, TableOfContents
├── common/    ArticleCard, ArticleIndex, CategoryCard, ImageViewer, NavigationCard
└── layout/    Footer, Header, SearchBar, Sidebar
```

| Componente | Responsabilidade |
|---|---|
| `MainLayout` | HTML base (`lang="pt-BR"`), título `"{título} | Noxys Wiki"`, link "Pular para o conteúdo" (`#conteudo`), Header, Sidebar, Footer e scripts de navegação mobile e busca mobile. Não contém lógica específica de página |
| `Header` | Marca, links principais, busca desktop, botão de menu e botão/painel de busca mobile |
| `SearchBar` | Formulário `GET /busca?q=`; recebe `id` do campo (único na página) e `class` opcional do contêiner |
| `Sidebar` | Navegação por seções e categorias; destaca a página atual com `aria-current` |
| `Footer` | Rodapé (`.site-footer`) com links para Sobre e Categorias |
| `ArticleHeader` | Tipo, título, descrição, aliases e categorias (links) |
| `Breadcrumbs` | Caminho de navegação genérico: recebe uma lista de passos; artigos usam `articleBreadcrumbs` e categorias usam `categoryBreadcrumbs` |
| `InfoBox` | Caixa lateral com imagem, variantes e seções de campos |
| `TableOfContents` | Índice de `h2` e `h3`; só aparece com mais de um título |
| `RelatedArticles` | Até 5 artigos com categorias em comum |
| `ArticleCard`, `CategoryCard`, `NavigationCard` | Cartões reutilizáveis. `CategoryCard` tem modo compacto (home) e modo detalhado, com descrição, subcategorias, divisão por tipo e exemplos (`/categorias` e páginas de categoria) |
| `CategoryTree` | Índice hierárquico de categorias, em listas aninhadas (componente recursivo) |
| `ImageViewer` | Janela (`<dialog>`) de ampliação; reúne a imagem da infobox e as do artigo, com navegação anterior/próxima, teclado e legenda a partir do `title` da imagem |

### Utilitários (`src/utils/`)

`article-types.ts` (tipos, nomes e resumo por tipo), `articles.ts` (acesso aos artigos principais publicados e ao conjunto completo de rotas publicadas), `categories.ts`, `format.ts` (contagens, listas de títulos, capitalização), `navigation.ts`, `slugify.mjs`, `remark-wiki-links.mjs`, `validate-wiki-links.mjs`. Lógica nova que não dependa de Astro deve ficar aqui, para ser testável.

### Scripts de navegador (`src/scripts/`)

`image-viewer.ts`, `mobile-navigation.ts`, `mobile-search.ts`, `page-search.ts`.

## 9. Navegação mobile

Ponto de quebra: `768px`.

- Abaixo dele, a sidebar vira um painel lateral com sobreposição; o menu abre e fecha por botão, sobreposição ou `Esc`, mantém o foco dentro do painel e usa `inert` quando fechado.
- A busca mobile é um painel que abre pelo botão com lupa; o campo do desktop é ocultado pela classe `.desktop-search`.
- Menu e busca se fecham mutuamente, por eventos de janela (`noxys:sidebar-opening` e `noxys:search-opening`).
- Ao voltar para telas largas, o estado mobile é desfeito.

## 10. CSS e identidade visual

CSS convencional. `global.css` importa `design-tokens.css` e `base.css`; cada componente ou página importa o próprio arquivo.

```text
src/styles/
├── global.css, design-tokens.css, base.css
├── layout/   header, sidebar, footer, main-layout
├── common/   article-card, category-card, image-viewer, navigation-card, search-bar
├── article/  article-header, breadcrumbs, infobox, related-articles, table-of-contents
└── pages/    article-index, categories, category, home, search, world
```

### Tokens (`design-tokens.css`)

| Grupo | Variáveis |
|---|---|
| Fundos | `--color-background #141722`, `--color-surface #1D2231`, `--color-surface-hover #292F42`, `--color-surface-raised #252B3D` |
| Bordas | `--color-border #353B50`, `--color-border-ornamental #756A9B` |
| Textos | `--color-text #ECEAF2`, `--color-text-secondary #C5C4D2`, `--color-text-muted #9699AD` |
| Destaques | `--color-primary #A78BFA`, `--color-primary-hover #C4B5FD` |
| Metais | `--color-metal-gold #B6A17A`, `--color-metal-silver #AEB5C5` |
| Tipografia | `--font-body` Inter; `--font-heading` Cormorant Garamond (com fallbacks) |
| Dimensões | `--layout-max-width 1200px`, `--content-max-width 900px`, `--sidebar-width 220px`; telas ≥ 1440px ampliam layout e conteúdo |
| Espaço, raio, transição | `--spacing-xs…2xl`, `--radius-sm/md/lg`, `--transition-fast/normal` |

Linguagem visual: tema escuro, títulos em serifa (Cormorant), detalhes dourados e roxos em bordas e títulos ("estilo ornamental"), cartões com borda superior de destaque e leve elevação no hover. Vários componentes (cartões de categoria e navegação, infobox, visualizador de imagens, chips de categoria) respeitam `prefers-reduced-motion`; estender isso aos demais é uma melhoria pendente.

### Acessibilidade

- **Contraste (WCAG):** todos os textos atingem AA (mínimo 4,5:1) sobre todas as superfícies; o par mais baixo é o texto atenuado sobre o fundo de hover (4,72:1). As bordas (`--color-border`, 1,2 a 1,6:1) são decorativas; a borda ornamental fica entre 2,7:1 e 3,7:1, e o campo de pesquisa é o único controle que depende de borda para ser identificado.
- **Link de salto:** "Pular para o conteúdo" aparece ao receber foco por teclado e leva ao `#conteudo` do `MainLayout`.
- **Movimento reduzido:** regra global em `base.css` desativa animações, transições e rolagem suave quando o usuário prefere menos movimento.
- **Foco visível:** links e botões usam contorno em `--color-primary`.

A identidade visual é considerada boa pelo autor, com refinos estéticos pontuais previstos. Mudanças radicais de estilo ficam para uma branch separada, depois que o site estiver pronto.

## 11. Imagens, ícones e fontes

```text
public/
├── fonts/     Inter e Cormorant_Garamond (fontes variáveis normal e itálica + licença OFL)
├── icons/
└── images/    characters, creatures, locations, miscellaneous, organizations, testes
```

- Arquivos de `public/` são servidos a partir da raiz: `"/images/characters/mintaka-petra.png"`.
- Fontes locais declaradas em `base.css` com `@font-face` (normal e itálico variáveis). As famílias estáticas por peso foram removidas por não serem usadas.
- `public/images/entities/` ainda não existe; criar quando houver imagens de entidades.
- `src/assets/` existe, mas a convenção para imagens editoriais é `public/images/`.
- Imagens do corpo do artigo ganham legenda a partir do texto entre aspas: `![Alt](/images/x.png "Legenda")`.

## 12. Configuração

### `astro.config.mjs`

`site` aponta para `http://localhost:4321` e o processador de Markdown (`unified`) recebe o plugin `remarkWikiLinks`.

### `tsconfig.json`

Estende `astro/tsconfigs/strict`.

### `vitest.config.ts`

Ambiente `node`; inclui `src/**/*.test.ts`.

### `package.json`

Projeto privado, `type: "module"`. Dependências: `astro`, `@astrojs/markdown-remark`. Desenvolvimento: `@astrojs/check`, `pagefind`, `typescript`, `vitest`.

## 13. Testes automatizados

Testes ao lado do código que verificam: `src/utils/*.test.ts`. Cobrem `slugify`/`getArticleSlug`, `format`, `article-types`, `categories` (cadastro, hierarquia, caminhos e validação), `navigation` (incluindo seção única por tipo e `isCurrentPath`), visibilidade e indexação de artigos, `validate-wiki-links` (incluindo código e vínculos entre personagem e páginas satélite) e `remark-wiki-links` (com árvores mdast). `scripts/new-article.test.ts` exercita o comando de criação em um projeto temporário e valida parâmetros, tipos de personagem-pai, colisões de slug, escaping YAML e a geração das páginas satélite.

Convenções: um arquivo por módulo; nomes descrevem o comportamento esperado, em português; comportamento ainda não implementado fica como `it.todo`; lógica nova sem dependência do Astro vai para `src/utils/`.

Os testes unitários de `src/utils/*.test.ts` também são testes de caixa branca da lógica pura. `npm run test:integration` executa `astro check`, o build completo com validação de conteúdo/Pagefind e a suíte Vitest. `npm run test:blackbox` verifica o site gerado sem depender dos detalhes internos dos componentes: páginas essenciais, páginas satélite, conteúdo, todas as imagens da galeria, prioridade Idle/Concept do infobox, headings/índice das galerias sem duplicação, estado de rascunhos, idioma, link de salto, pontos da busca e índice Pagefind. Scripts de navegador (menu, busca e galeria) ainda não têm testes automatizados de interação no DOM; o smoke test cobre a integração estática da busca e das galerias.

## 14. Git e repositório

- Repositório remoto: `github.com/Arthzin5567/Wiki-Noxys`, branch principal `main`.
- `.gitignore`: `dist/`, `.astro/`, `node_modules/`, arquivos `.env*` (exceto `.env.example`), logs, `.DS_Store` e `*.zip`.
- **Limpeza de 01/12/2026:** por falta de `.gitignore` no início, `node_modules`, `dist` e `.astro` haviam sido versionados. Foram removidos do índice e de todo o histórico (`git filter-branch`), junto com as fontes estáticas não usadas e imagens de teste não referenciadas. O `.git` caiu de cerca de 81 MB para 2 MB, e a `main` remota foi atualizada com `push --force`. Um backup do histórico anterior ficou em `../wiki-noxys-antes.bundle`, fora do repositório, e pode ser apagado quando conveniente.
- **Fluxo:** mudanças maiores em branch própria (por exemplo, `testes-utils`), integradas à `main` com `git merge --no-ff`. Mensagens no formato `tipo: descrição` (`feat`, `fix`, `chore`, `test`, `style`, `docs`).
- Se o Git não encontrar editor, use `--no-edit` ou configure `core.editor`.

## 15. Estado de validação

Em 18/12/2026:

- `npm run test:integration`: `astro check` sem erros, build aprovado e 175 testes passando (incluindo seis testes do gerador de artigos).
- `npm run test:blackbox`: aprovado; 61 páginas geradas, 35 páginas indexadas pelo Pagefind, 41 rotas essenciais verificadas, todas as imagens de galeria conferidas, headings sem duplicação, rascunhos fora da publicação e prioridades do infobox validadas.
- O build não apresenta wikilinks quebrados; ainda avisa sobre categorias cadastradas sem artigos.
- Slugs duplicados agora interrompem a geração de rotas; wikilinks sem destino slugificável permanecem texto simples.

## 16. Decisões de arquitetura

1. Uma única wiki para o universo Noxys.
2. Astro como framework; TypeScript para lógica e validação.
3. Markdown puro, sem MDX.
4. Coleção única `articles`, em subpastas por tipo; o tipo vem do frontmatter.
5. Categorias editoriais independentes do tipo.
6. URLs de artigo globais (`/wiki/<slug>`), sem prefixo de pasta.
7. Infobox flexível, definida por metadados.
8. Pagefind para busca local.
9. CSS convencional, com tokens.
10. Site estático, sem backend nem banco de dados.
11. Git para histórico; sem sistema próprio de edição.
12. Referências podem ser uma seção padronizada nos artigos, sem obrigatoriedade.
13. **Fonte única de verdade:** tipos de artigo (`article-types.ts`), seções (`navigation.ts`), acesso a artigos publicados (`articles.ts`) e agrupamento de categorias (`categories.ts`). Nada disso é repetido nas páginas.
14. **Lógica pura em `src/utils/`, com testes**, e componentes finos que só a consomem.
15. Falhar cedo: tipo sem seção, slug duplicado e wikilink quebrado são detectados no build ou nos testes.
16. JavaScript de navegador apenas onde necessário (menu, busca, visualizador).

## 17. Limitações conhecidas e próximas tarefas

### Limitações conhecidas

- `slugify` devolve vazio para escritas não latinas; categorias assim são ignoradas.
- O validador de wikilinks não trata blocos de código indentados.
- Wikilinks dentro de texto de links Markdown não são validados.
- A busca só funciona depois do build.
- `RelatedArticles` compara categorias pelo nome exato e não considera a hierarquia (por exemplo, irmãs ou categoria-pai).
- Cada categoria tem um único pai; classificações cruzadas são feitas colocando o artigo em várias categorias.

### Pendências do projeto

- Decidir o conceito de Lore e criar `/mundo/lore`.
- Cadastrar as categorias reais em `src/data/categories.ts` à medida que o conteúdo for criado.
- Revisar e publicar os rascunhos restantes de personagens e organizações, escrevendo descrições. Quando forem publicados, acrescentar wikilinks que hoje aparecem como texto simples.
- Resolver as inconsistências editoriais: "Black Star" ou "Estrela Negra"; "Rígel Lux", "Rígel Starr" ou "Rígel Lux Starr"; "Tsuki Draco" ou "Tsuki Dragonring"; patente de Pterqual (Soldado ou Coronel); participação Dinossar na mineração de Crystal (70–75% ou 76%); anos e idades de Tsuki.
- Adicionar imagens às fichas em rascunho que ainda não têm ilustrações.
- Criar os demais departamentos menores da Guarda Real e as categorias específicas conforme o conteúdo.
- Remover `artigo-de-teste.md` e `reino-de-teste.md` quando houver conteúdo real.
- Finalizar a identidade visual; revisar responsividade e acessibilidade.
- Desenvolver a biografia de Sírius antes de publicar seu artigo e completar/revisar os tópicos ainda em aberto da província de Crystal.
- Revisar SEO básico (metadados, ícone do site) e desempenho.
- Reavaliar o limite de resultados da busca se o volume de artigos crescer.

## 18. Boas práticas para continuidade

- Antes de modificar um arquivo, conferir o conteúdo atual; o histórico de conversas pode descrever versões anteriores.
- Não presumir que uma sugestão foi aplicada: validar com `npm run check`, `npm test` e `npm run build`.
- Fazer uma alteração conceitual por vez e commitar em etapas.
- Escrever o teste antes de corrigir um bug de lógica em `src/utils/`.
- Não colocar lógica específica de página em `MainLayout`.
- Não confundir caminhos públicos (`/pagefind/pagefind.js`) com módulos que o Vite resolve no build.
- Manter os artigos independentes dos componentes visuais.
- Evitar dependências novas quando Astro, TypeScript, CSS e Pagefind já resolvem.
- Preservar o caráter didático: explicar o papel dos arquivos, a razão das decisões e como validar cada etapa.

---

Atualize este documento quando houver mudança estrutural, decisão arquitetural nova ou conclusão de etapa importante.
