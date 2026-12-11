/** localStorage access that never throws (private mode, blocked storage). */
export const safeStorage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Storage unavailable: the value only lives for this page load.
    }
  },
  remove(key: string) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};

export const storageKeys = {
  session: 'sinyalio.session',
  language: 'sinyalio.lang',
  theme: 'sinyalio.theme',
  staleBuildReload: 'sinyalio.staleBuildReload',
  preferredCity: 'sinyalio.city',
  cityPromptSkipped: 'sinyalio.cityPromptSkipped',
  mapMode: 'sinyalio.mapMode',
  organization: 'sinyalio.organization',
} as const;
