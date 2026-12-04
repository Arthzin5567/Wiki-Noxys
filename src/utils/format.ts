/** Ex.: formatCount(1, "artigo", "artigos") → "1 artigo". */
export function formatCount(
  count: number,
  singular: string,
  plural: string,
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Primeira letra maiúscula: "personagem" → "Personagem". */
export function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase("pt-BR") + text.slice(1);
}

/**
 * Resume uma lista de títulos em português.
 * "A" · "A e B" · "A, B e C" · com mais de `max`: "A, B, C e mais 2".
 */
export function summarizeTitles(titles: string[], max = 3): string {
  const shown = titles.slice(0, max);
  const rest = titles.length - shown.length;

  if (rest > 0) return `${shown.join(", ")} e mais ${rest}`;
  if (shown.length <= 1) return shown.join("");

  return `${shown.slice(0, -1).join(", ")} e ${shown.slice(-1).join("")}`;
}
