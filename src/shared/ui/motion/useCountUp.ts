import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Counts from the number on screen to `value` with a short ease-out, so a number that appears or changes reads as
 * a change. Under reduced motion the final value shows at once.
 */
export const useCountUp = (value: number, durationMs = 600) => {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    if (reduced) return;
    const from = current.current;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      current.current = Math.round(from + (value - from) * easeOutCubic(progress));
      setShown(current.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs, reduced]);

  return reduced ? value : shown;
};
