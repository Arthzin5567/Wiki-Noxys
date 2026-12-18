// @ts-nocheck -- Astro check does not load Node's type definitions for CLI tests.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const projectRoot = process.cwd();
let fixtureRoot: string;

function runGenerator(...args: string[]) {
  return spawnSync(
    process.execPath,
    [join(fixtureRoot, "scripts/new-article.mjs"), ...args],
    { encoding: "utf8" },
  );
}

function writeParent(type = "character") {
  const parentPath = join(
    fixtureRoot,
    "src/content/articles/characters/test-hero.md",
  );
  writeFileSync(
    parentPath,
    `---\ntitle: "Test Hero"\ntype: "${type}"\ndraft: false\n---\n`,
  );
}

describe("scripts/new-article.mjs", () => {
  beforeEach(() => {
    fixtureRoot = mkdtempSync(join(tmpdir(), "noxys-new-article-"));
    for (const directory of [
      "scripts",
      "src/utils",
      "src/content/articles/characters",
      "src/content/articles/entities",
      "templates/articles",
    ]) {
      mkdirSync(join(fixtureRoot, directory), { recursive: true });
    }

    cpSync(
      join(projectRoot, "scripts/new-article.mjs"),
      join(fixtureRoot, "scripts/new-article.mjs"),
    );
    cpSync(
      join(projectRoot, "src/utils/slugify.mjs"),
      join(fixtureRoot, "src/utils/slugify.mjs"),
    );
    for (const template of [
      "character.md",
      "character-gallery.md",
      "character-relationships.md",
      "character-abilities.md",
    ]) {
      cpSync(
        join(projectRoot, "templates/articles", template),
        join(fixtureRoot, "templates/articles", template),
      );
    }
    writeParent();
  });

  afterEach(() => {
    rmSync(fixtureRoot, { recursive: true, force: true });
  });

  it("cria uma página satélite rascunho com vínculo e modelo corretos", () => {
    const result = runGenerator(
      "character-gallery",
      "Test Hero — Gallery",
      "--parent",
      "Test Hero",
    );
    const target = join(
      fixtureRoot,
      "src/content/articles/characters/test-hero-gallery.md",
    );

    expect(result.status).toBe(0);
    expect(existsSync(target)).toBe(true);
    expect(readFileSync(target, "utf8")).toContain(
      'parentCharacter: "test-hero"',
    );
    expect(readFileSync(target, "utf8")).toContain("gallery: []");
    expect(readFileSync(target, "utf8")).toContain("draft: true");
  });

  it("exige o slug do personagem para tipos satélite", () => {
    const result = runGenerator(
      "character-relationships",
      "Test Hero — Relationships",
    );

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("exige --parent");
  });

  it("recusa personagem-pai inexistente", () => {
    const result = runGenerator(
      "character-abilities",
      "Unknown Hero — Abilities",
      "--parent",
      "unknown-hero",
    );

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("artigo principal não encontrado");
  });

  it("recusa como personagem-pai um artigo de outro tipo", () => {
    writeParent("creature");
    const result = runGenerator(
      "character-gallery",
      "Wrong Parent — Gallery",
      "--parent",
      "test-hero",
    );

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("não é um personagem principal");
  });

  it("impede colisão de slug com qualquer subpasta", () => {
    writeFileSync(
      join(fixtureRoot, "src/content/articles/entities/test-hero-gallery.md"),
      "---\ntitle: Other\ntype: entity\n---\n",
    );
    const result = runGenerator(
      "character-gallery",
      "Test Hero — Gallery",
      "--parent",
      "test-hero",
    );

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("já existe um artigo com o endereço");
  });

  it("escapa aspas do título na saída YAML", () => {
    const result = runGenerator("character", 'Hero "Nova"');
    const target = join(
      fixtureRoot,
      "src/content/articles/characters/hero-nova.md",
    );

    expect(result.status).toBe(0);
    expect(readFileSync(target, "utf8")).toContain('title: "Hero \\"Nova\\""');
  });
});
