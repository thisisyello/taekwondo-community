export function addRecentSearch(previous: readonly string[], keyword: string): string[] {
  const value = keyword.trim();
  if (!value) return [...previous];
  return [value, ...previous.filter((item) => item !== value)].slice(0, 5);
}
