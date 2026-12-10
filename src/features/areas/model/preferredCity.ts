import { useCallback, useSyncExternalStore } from 'react';
import { z } from 'zod';
import { safeStorage, storageKeys } from '@/shared/lib/storage';

/** The city the user looks at, remembered on this device so the map opens there next time. */
export interface PreferredCity {
  id: string;
  name: string;
}

const preferredCitySchema = z.object({ id: z.guid(), name: z.string().min(1) });

const listeners = new Set<() => void>();

const parse = (raw: string | null): PreferredCity | null => {
  if (raw === null) return null;
  try {
    const result = preferredCitySchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
};

let cachedRaw: string | null | undefined;
let cachedCity: PreferredCity | null = null;

/** The saved city, or null when none (or something unreadable) is stored. */
export const readPreferredCity = (): PreferredCity | null => {
  const raw = safeStorage.get(storageKeys.preferredCity);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedCity = parse(raw);
  }
  return cachedCity;
};

export const savePreferredCity = (city: PreferredCity | null) => {
  if (city) safeStorage.set(storageKeys.preferredCity, JSON.stringify({ id: city.id, name: city.name }));
  else safeStorage.remove(storageKeys.preferredCity);
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The saved city and a setter; every component using it follows a change. */
export const usePreferredCity = () => {
  const city = useSyncExternalStore(subscribe, readPreferredCity);
  const setCity = useCallback((next: PreferredCity | null) => savePreferredCity(next), []);
  return [city, setCity] as const;
};
