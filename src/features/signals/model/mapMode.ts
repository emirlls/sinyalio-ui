import { useCallback, useState } from 'react';
import { safeStorage, storageKeys } from '@/shared/lib/storage';
import type { SignalMapMode } from '../components/SignalMap';

const read = (): SignalMapMode => (safeStorage.get(storageKeys.mapMode) === 'heat' ? 'heat' : 'points');

/** Points or heat on the explore map, remembered on this device. */
export const useMapMode = () => {
  const [mode, setMode] = useState<SignalMapMode>(read);
  const change = useCallback((next: SignalMapMode) => {
    safeStorage.set(storageKeys.mapMode, next);
    setMode(next);
  }, []);
  return [mode, change] as const;
};
