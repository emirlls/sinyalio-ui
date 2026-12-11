/** What decides whether a navigation entry is lit for the current page. */
export interface NavMatch {
  to: string;
  /** Lit only on `to` itself, not on the pages under it. */
  end?: boolean;
  /** Other pages that belong to this entry, e.g. a signal's page to "Explore". */
  activeFor?: RegExp;
}

export function isNavActive(entry: NavMatch, pathname: string): boolean {
  if (entry.activeFor?.test(pathname)) return true;
  if (pathname === entry.to) return true;
  return !entry.end && pathname.startsWith(`${entry.to.replace(/\/$/, '')}/`);
}
