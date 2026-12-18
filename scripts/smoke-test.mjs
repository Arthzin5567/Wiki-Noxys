#!/usr/bin/env node
/** Black-box checks for the built site. Run after `npm run build`. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");
const requiredPages = [
  "index.html",
  "404.html",
  "busca/index.html",
  "categorias/index.html",
  "personagens/index.html",
  "organizacoes/index.html",
  "mundo/index.html",
  "wiki/artigo-de-teste/index.html",
  "wiki/reino-de-teste/index.html",
  "wiki/sir-gawain-supernova/index.html",
  "wiki/martio-juno/index.html",
  "wiki/mintaka-petra/index.html",
  "wiki/orion-dragonring/index.html",
  "wiki/tainan-airuman/index.html",
  "wiki/crystal/index.html",
  "wiki/mordare/index.html",
  "wiki/sir-nero-blaffarde/index.html",
  "wiki/sir-pterqual-dinossar/index.html",
  "wiki/tsuki-draco/index.html",
  "wiki/martio-juno-galeria/index.html",
  "wiki/martio-juno-relacionamentos/index.html",
  "wiki/martio-juno-poderes-e-habilidades/index.html",
  "wiki/mintaka-petra-galeria/index.html",
  "wiki/mintaka-petra-relacionamentos/index.html",
  "wiki/mintaka-petra-poderes-e-habilidades/index.html",
  "wiki/mordare-galeria/index.html",
  "wiki/mordare-relacionamentos/index.html",
  "wiki/mordare-poderes-e-habilidades/index.html",
  "wiki/orion-dragonring-galeria/index.html",
  "wiki/orion-dragonring-relacionamentos/index.html",
  "wiki/orion-dragonring-poderes-e-habilidades/index.html",
  "wiki/sir-gawain-supernova-galeria/index.html",
  "wiki/sir-gawain-supernova-relacionamentos/index.html",
  "wiki/sir-gawain-supernova-poderes-e-habilidades/index.html",
  "wiki/sir-nero-blaffarde-galeria/index.html",
  "wiki/sir-nero-blaffarde-poderes-e-habilidades/index.html",
  "wiki/sir-pterqual-dinossar-galeria/index.html",
  "wiki/sir-pterqual-dinossar-relacionamentos/index.html",
  "wiki/sir-pterqual-dinossar-poderes-e-habilidades/index.html",
  "wiki/tainan-airuman-galeria/index.html",
  "wiki/tainan-airuman-poderes-e-habilidades/index.html",
];
const failures = [];

if (!existsSync(dist)) {
  console.error("Falha: diretório dist/ ausente. Execute npm run build.");
  process.exit(1);
}

for (const page of requiredPages) {
  const file = join(dist, page);
  if (!existsSync(file)) {
    failures.push(`página esperada ausente: /${page}`);
    continue;
  }

  const html = readFileSync(file, "utf8");
  if (!html.includes('<html lang="pt-BR">')) {
    failures.push(`idioma pt-BR ausente em /${page}`);
  }
  if (!html.includes('href="#conteudo"')) {
    failures.push(`link de salto ausente em /${page}`);
  }
}

const contentChecks = new Map([
  ["wiki/sir-gawain-supernova/index.html", "Radiância"],
  ["wiki/martio-juno/index.html", "Fusão Cósmica"],
  ["wiki/mintaka-petra/index.html", "Gaia"],
  ["wiki/orion-dragonring/index.html", "Audição Supernova"],
  ["wiki/tainan-airuman/index.html", "Lobo-guará"],
  ["wiki/crystal/index.html", "Grande Cratera"],
  ["wiki/mordare/index.html", "Manipulação de sangue"],
  ["wiki/sir-nero-blaffarde/index.html", "Atração e repulsão"],
  ["wiki/sir-pterqual-dinossar-poderes-e-habilidades/index.html", "Manipulação do Ar"],
  ["wiki/tsuki-draco/index.html", "Corte Dimensional"],
  ["wiki/martio-juno-galeria/index.html", "Galeria de imagens"],
  ["wiki/martio-juno-relacionamentos/index.html", "Relações pessoais"],
  ["wiki/martio-juno-poderes-e-habilidades/index.html", "Técnicas especiais"],
  ["wiki/mintaka-petra-galeria/index.html", "Galeria de imagens"],
  ["wiki/mordare-galeria/index.html", "Galeria de imagens"],
  ["wiki/orion-dragonring-galeria/index.html", "Galeria de imagens"],
  ["wiki/sir-gawain-supernova-galeria/index.html", "Galeria de imagens"],
  ["wiki/sir-nero-blaffarde-galeria/index.html", "Galeria de imagens"],
  ["wiki/sir-pterqual-dinossar-galeria/index.html", "Galeria de imagens"],
  ["wiki/tainan-airuman-galeria/index.html", "Galeria de imagens"],
]);

for (const [page, expectedText] of contentChecks) {
  const html = readFileSync(join(dist, page), "utf8");
  if (!html.includes(expectedText)) {
    failures.push(`conteúdo esperado ausente em /${page}: ${expectedText}`);
  }

  const imagePaths = [...html.matchAll(/(?:src|data-src)="(\/images\/[^\"]+)"/g)]
    .map((match) => decodeURIComponent(match[1]));
  for (const imagePath of imagePaths) {
    if (!existsSync(join(dist, imagePath.slice(1)))) {
      failures.push(`imagem ausente em /${page}: ${imagePath}`);
    }
  }
}

const galleryFolders = [
  "martio-juno",
  "mintaka-petra",
  "mordare",
  "orion-dragonring",
  "sir-gawain-supernova",
  "sir-nero-blaffarde",
  "sir-pterqual-dinossar",
  "tainan-airuman",
];

for (const character of galleryFolders) {
  const page = `wiki/${character}-galeria/index.html`;
  const html = readFileSync(join(dist, page), "utf8");
  const galleryHeadingCount = (html.match(/id="galeria-de-imagens"/g) ?? []).length;
  if (galleryHeadingCount !== 1) {
    failures.push(`título da galeria ausente ou duplicado em /${page}`);
  }
  if (html.includes(">Imagens</h2>")) {
    failures.push(`título de galeria duplicado em /${page}`);
  }
  const images = [...html.matchAll(/<img[^>]+src="(\/images\/characters\/[^\"]+)"/g)]
    .map((match) => decodeURIComponent(match[1]));
  const sourceFiles = readdirSync(
    join(process.cwd(), "public/images/characters", character),
  ).filter((file) => /\.(png|jpe?g|webp|gif)$/i.test(file));

  if (images.length !== sourceFiles.length) {
    failures.push(
      `galeria incompleta em /${page}: ${images.length}/${sourceFiles.length} imagens`,
    );
  }

  for (const file of sourceFiles) {
    const imagePath = `/images/characters/${character}/${file}`;
    if (!images.includes(imagePath)) {
      failures.push(`imagem ausente na galeria /${page}: ${imagePath}`);
    }
  }
}

const infoboxCharacters = galleryFolders;
for (const character of infoboxCharacters) {
  const page = `wiki/${character}/index.html`;
  const html = readFileSync(join(dist, page), "utf8");
  const primary = html.match(/<img[^>]*data-infobox-image[^>]*src="([^"]+)"|<img[^>]*src="([^"]+)"[^>]*data-infobox-image/);
  const primaryPath = primary?.[1] ?? primary?.[2];
  const imageFiles = readdirSync(
    join(process.cwd(), "public/images/characters", character),
  );
  const hasIdle = imageFiles.some((file) => /idle/i.test(file));

  if (!primaryPath || !(hasIdle ? /idle/i : /concept/i).test(primaryPath)) {
    failures.push(`imagem principal do infobox não prioriza Idle/Concept em /${page}`);
  }

  const variantSources = [...html.matchAll(/data-src="([^"]+)"/g)]
    .map((match) => decodeURIComponent(match[1]))
    .filter((source) => source !== primaryPath);
  for (const source of variantSources) {
    if (!/concept/i.test(source)) {
      failures.push(`variante não conceitual no infobox de /${page}: ${source}`);
    }
  }

  if (!html.includes(`/wiki/${character}-galeria`)) {
    failures.push(`link para a galeria ausente no perfil /${page}`);
  }
}

const supplementaryPages = [
  ["martio-juno-relacionamentos", "martio-juno"],
  ["martio-juno-poderes-e-habilidades", "martio-juno"],
  ["mintaka-petra-relacionamentos", "mintaka-petra"],
  ["mintaka-petra-poderes-e-habilidades", "mintaka-petra"],
  ["mordare-relacionamentos", "mordare"],
  ["mordare-poderes-e-habilidades", "mordare"],
  ["orion-dragonring-relacionamentos", "orion-dragonring"],
  ["orion-dragonring-poderes-e-habilidades", "orion-dragonring"],
  ["sir-gawain-supernova-relacionamentos", "sir-gawain-supernova"],
  ["sir-gawain-supernova-poderes-e-habilidades", "sir-gawain-supernova"],
  ["sir-nero-blaffarde-poderes-e-habilidades", "sir-nero-blaffarde"],
  ["sir-pterqual-dinossar-relacionamentos", "sir-pterqual-dinossar"],
  ["sir-pterqual-dinossar-poderes-e-habilidades", "sir-pterqual-dinossar"],
  ["tainan-airuman-poderes-e-habilidades", "tainan-airuman"],
];

for (const [slug, parent] of supplementaryPages) {
  const html = readFileSync(join(dist, "wiki", slug, "index.html"), "utf8");
  if (!html.includes(`/wiki/${parent}`)) {
    failures.push(`link de retorno ausente em /wiki/${slug}`);
  }
}

const characterIndex = readFileSync(join(dist, "personagens/index.html"), "utf8");
if (characterIndex.includes("martio-juno-galeria") || characterIndex.includes("martio-juno-poderes-e-habilidades")) {
  failures.push("páginas satélite foram incluídas no índice geral de personagens");
}

const siriusDraft = readFileSync(
  join(process.cwd(), "src/content/articles/characters/sirius-juno.md"),
  "utf8",
);
const frontmatterDelimiters = siriusDraft.match(/^---\s*$/gm) ?? [];
if (frontmatterDelimiters.length !== 2) {
  failures.push("o rascunho de Sírius deve conter exatamente um bloco de frontmatter");
}
if (!/^draft:\s*true\s*$/m.test(siriusDraft)) {
  failures.push("Sírius deve continuar como rascunho enquanto falta a ficha biográfica");
}
if (existsSync(join(dist, "wiki/sirius-juno/index.html"))) {
  failures.push("artigo de Sírius incompleto apareceu no site publicado");
}
if (existsSync(join(dist, "wiki/dora-magellan-galeria/index.html"))) {
  failures.push("galeria de Dora apareceu publicada junto de um perfil em rascunho");
}

const searchPage = readFileSync(join(dist, "busca/index.html"), "utf8");
if (!searchPage.includes('id="search-results"') || !searchPage.includes('id="search-status"')) {
  failures.push("a página de busca não contém os pontos de montagem esperados");
}

if (!existsSync(join(dist, "pagefind/pagefind.js"))) {
  failures.push("índice JavaScript do Pagefind ausente");
}

const pagefind = JSON.parse(readFileSync(join(dist, "pagefind/pagefind-entry.json"), "utf8"));
const indexedPageCount = pagefind.languages?.["pt-br"]?.page_count ?? 0;
if (indexedPageCount < 7) failures.push("Pagefind indexou menos de sete páginas publicadas");

if (failures.length) {
  console.error("Falhas no smoke test do site:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Smoke test aprovado: ${requiredPages.length} páginas, páginas satélite, galerias, infoboxes, busca e índice Pagefind.`);
