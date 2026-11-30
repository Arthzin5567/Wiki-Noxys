export function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getArticleSlug(id) {
  const filename = id.split('/').pop() ?? id;

  return slugify(
    filename.replace(/\.(md|mdx)$/i, '')
  );
}