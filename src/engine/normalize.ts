/**
 * Normalizes STEM answers for deterministic matching: strips accents,
 * removes apostrophes/dots inside acronyms, preserves #, *, +, and collapses separators.
 */
export function normalizeAnswer(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`.]/g, '')
    .replace(/[-_/]+/g, ' ')
    .replace(/[^a-z0-9*+#\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
