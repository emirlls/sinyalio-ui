import { useCallback, useSyncExternalStore } from 'react';
import { useIsAuthenticated } from '@/features/auth/queries';
import { useMyProfile, useUpdateMyProfile } from '@/features/me/queries';
import { z } from 'zod';
import { safeStorage, storageKeys } from '@/shared/lib/storage';

/** A city the user looks at; remembered on this device, and on the account when signed in. */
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

/** The city chosen on this device, and a setter; every component using it follows a change. */
export const useBrowserCity = () => {
  const city = useSyncExternalStore(subscribe, readPreferredCity);
  const setCity = useCallback((next: PreferredCity | null) => savePreferredCity(next), []);
  return [city, setCity] as const;
};

/** The city a person's account keeps, as the profile endpoint returns it. */
export interface AccountCity {
  cityId: string | null;
  cityName: string | null;
}

/**
 * The city the app opens on: the one kept on the account, or, signed out, before the profile arrives or when the
 * account has none, the one chosen on this device.
 */
export const resolvePreferredCity = (
  account: AccountCity | undefined,
  browser: PreferredCity | null,
): PreferredCity | null =>
  account?.cityId && account.cityName ? { id: account.cityId, name: account.cityName } : browser;

/**
 * The city the app opens on, and a setter. Signed in, it is kept on the account (and on this device, for after
 * signing out); signed out, on this device only.
 */
export const usePreferredCity = () => {
  const authenticated = useIsAuthenticated();
  const profile = useMyProfile(authenticated);
  const update = useUpdateMyProfile();
  const [browserCity, setBrowserCity] = useBrowserCity();
  const city = resolvePreferredCity(authenticated ? profile.data : undefined, browserCity);
  const { mutate } = update;
  const setCity = useCallback(
    (next: PreferredCity | null) => {
      setBrowserCity(next);
      if (authenticated) mutate({ cityId: next?.id ?? null });
    },
    [authenticated, mutate, setBrowserCity],
  );
  return [city, setCity] as const;
};
