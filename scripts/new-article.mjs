#!/usr/bin/env node
/**
 * Cria um artigo novo a partir de um modelo em templates/articles/.
 *
 * Uso:
 *   npm run novo -- <tipo> "<Título do artigo>" [--parent <slug>]
 *
 * Tipos: character, character-gallery, character-relationships,
 * character-abilities, creature, entity, realm, province, organization,
 * concept, ability. Páginas satélite exigem --parent <slug-do-personagem>.
 * O artigo nasce como rascunho (draft: true), na pasta do tipo, com o nome do
 * arquivo igual ao slug do título.
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  writeSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { getArticleSlug, slugify } from "../src/utils/slugify.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const articlesDir = join(root, "src", "content", "articles");
const templatesDir = join(root, "templates", "articles");

// Tipo informado na linha de comando → pasta dentro de src/content/articles.
const folders = {
  character: "characters",
  "character-gallery": "characters",
  "character-relationships": "characters",
  "character-abilities": "characters",
  creature: "creatures",
  entity: "entities",
  realm: "locations",
  province: "locations",
  organization: "organizations",
  concept: "concepts",
  ability: "abilities",
};

function fail(message) {
  writeSync(2, `Erro: ${message}\n`);
  process.exit(1);
}

function listMarkdownFiles(dir) {
  if (!existsSync(dir)) return [];

  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);

    if (entry.isDirectory()) return listMarkdownFiles(path);

    return entry.name.endsWith(".md") ? [path] : [];
  });
}

// Escapa o título para uso dentro de uma string YAML entre aspas duplas.
function escapeYaml(text) {
  return JSON.stringify(text).slice(1, -1);
}

const [kind, ...args] = process.argv.slice(2);
const parentIndex = args.indexOf("--parent");
let parentCharacter;
if (parentIndex >= 0) {
  parentCharacter = args[parentIndex + 1];
  if (!parentCharacter || parentCharacter.startsWith("--")) {
    fail('informe o slug do personagem após "--parent".');
  }
  args.splice(parentIndex, 2);
}
const title = args.join(" ").trim();
const supplementaryTypes = new Set([
  "character-gallery",
  "character-relationships",
  "character-abilities",
]);

if (!kind || !title) {
  fail(
    `uso: npm run novo -- <tipo> "<Título>" [--parent <slug>]\n  tipos: ${Object.keys(folders).join(", ")}`,
  );
}

const folder = folders[kind];

if (!folder) {
  fail(
    `tipo "${kind}" desconhecido.\n  tipos aceitos: ${Object.keys(folders).join(", ")}`,
  );
}

if (supplementaryTypes.has(kind) && !parentCharacter) {
  fail(`o tipo "${kind}" exige --parent <slug-do-personagem>.`);
}

if (!supplementaryTypes.has(kind) && parentCharacter) {
  fail("--parent só pode ser usado com páginas satélite de personagem.");
}

if (parentCharacter) {
  parentCharacter = slugify(parentCharacter);
  const parentPath = join(articlesDir, "characters", `${parentCharacter}.md`);
  if (!existsSync(parentPath)) {
    fail(`artigo principal não encontrado: ${relative(root, parentPath)}`);
  }

  const parentFrontmatter = readFileSync(parentPath, "utf8").split(/^---\s*$/m)[1] ?? "";
  if (!/^type:\s*["']?character["']?\s*$/m.test(parentFrontmatter)) {
    fail(`o artigo ${parentCharacter} não é um personagem principal.`);
  }
}

const slug = slugify(title);

if (!slug) {
  fail(
    "o título não gera um endereço válido (use ao menos uma letra latina ou número).",
  );
}

// O slug é global: não pode repetir nenhum arquivo, em qualquer pasta.
const duplicate = listMarkdownFiles(articlesDir).find(
  (file) => getArticleSlug(file) === slug,
);

if (duplicate) {
  fail(
    `já existe um artigo com o endereço "${slug}": ${relative(root, duplicate)}`,
  );
}

const templatePath = join(templatesDir, `${kind}.md`);

if (!existsSync(templatePath)) {
  fail(`modelo não encontrado: ${relative(root, templatePath)}`);
}

const today = new Date().toLocaleDateString("sv-SE"); // AAAA-MM-DD, no fuso local

const content = readFileSync(templatePath, "utf8")
  .replaceAll("{{title}}", escapeYaml(title))
  .replaceAll("{{slug}}", slug)
  .replaceAll("{{parentCharacter}}", escapeYaml(parentCharacter ?? ""))
  .replaceAll("{{today}}", today);

const targetDir = join(articlesDir, folder);
const targetPath = join(targetDir, `${slug}.md`);

mkdirSync(targetDir, { recursive: true });
writeFileSync(targetPath, content, { flag: "wx" });

console.log(`Artigo criado: ${relative(root, targetPath)}`);
console.log("Lembretes:");
console.log("  - ele está como rascunho; troque draft para false ao publicar;");
console.log("  - preencha a descrição e as categorias (cadastre novas em src/data/categories.ts);");
if (supplementaryTypes.has(kind)) {
  console.log(`  - confira o vínculo parentCharacter: ${parentCharacter};`);
  if (kind === "character-gallery") {
    console.log("  - adicione imagens à lista gallery antes de publicar;");
  }
}
console.log("  - apague as seções e campos que não for usar.");
