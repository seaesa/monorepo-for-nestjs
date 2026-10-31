/** Lower-cased and without accents, as the database's `search_text` columns store it. */
function fold(text: string): string {
  return text.toLowerCase().normalize('NFD').replaceAll(/\p{M}/gu, '').replaceAll('đ', 'd');
}

/** Prisma passes `%`, `_` and `\` to LIKE as they are; escaped, they match themselves. */
const escapeLike = (text: string): string => text.replaceAll(/[%_\\]/g, String.raw`\$&`);

/** One Prisma filter per word of `q`, for a model with a `searchText` column. */
export function matchesEveryWord(q: string | undefined) {
  const words = q?.split(/\s+/).filter(Boolean) ?? [];
  return words.map((word) => ({ searchText: { contains: escapeLike(fold(word)) } }));
}
