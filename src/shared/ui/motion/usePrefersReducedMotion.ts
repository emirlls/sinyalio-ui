import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

const media = () => (typeof window.matchMedia === 'function' ? window.matchMedia(QUERY) : null);

const subscribe = (listener: () => void) => {
  const list = media();
  list?.addEventListener?.('change', listener);
  return () => list?.removeEventListener?.('change', listener);
};

/** Whether the visitor asked the system for less motion; follows a change while the page is open. */
export const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribe,
    () => media()?.matches === true,
    () => false,
  );
