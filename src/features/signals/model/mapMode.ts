import { useCallback, useState } from 'react';
import { safeStorage, storageKeys } from '@/shared/lib/storage';
import type { SignalMapMode } from '../components/SignalMap';

const read = (): SignalMapMode => (safeStorage.get(storageKeys.mapMode) === 'heat' ? 'heat' : 'points');

/** Makes the explore map open in this mode next time, e.g. from a link that promises the heat view. */
export const rememberMapMode = (mode: SignalMapMode) => safeStorage.set(storageKeys.mapMode, mode);

/** Points or heat on the explore map, remembered on this device. */
export const useMapMode = () => {
  const [mode, setMode] = useState<SignalMapMode>(read);
  const change = useCallback((next: SignalMapMode) => {
    rememberMapMode(next);
    setMode(next);
  }, []);
  return [mode, change] as const;
};
