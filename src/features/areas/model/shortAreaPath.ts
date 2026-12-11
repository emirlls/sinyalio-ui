/** "Neighbourhood, District, City" shortened to "District, City", where a list row has little room. */
export function shortAreaPath(displayPath: string): string {
  const parts = displayPath.split(', ');
  return parts.length > 2 ? parts.slice(-2).join(', ') : displayPath;
}
