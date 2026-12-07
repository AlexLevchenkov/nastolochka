export function hasCategory(
  categories: readonly string[],
  category: string,
): boolean {
  return categories.includes(category);
}
