/**
 * Slug Utility
 * Generate URL-safe slugs from strings
 */

export function slugify(text: string, options: { lower?: boolean; strict?: boolean } = {}): string {
  const { lower = true, strict = false } = options;

  let slug = text
    .toString()
    .normalize('NFD') // Normalize unicode
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^\w\s-]/g, '') // Remove non-word chars except spaces and hyphens
    .trim()
    .replace(/[\s_]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/--+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+/, '') // Remove leading hyphens
    .replace(/-+$/, ''); // Remove trailing hyphens

  if (lower) {
    slug = slug.toLowerCase();
  }

  if (strict) {
    slug = slug.replace(/[^a-z0-9-]/gi, '');
  }

  return slug;
}
