import { useCountUp } from './useCountUp';

/** A number that counts up to `value`; see useCountUp. */
export function CountUp({ value, durationMs = 600 }: { value: number; durationMs?: number }) {
  return <>{useCountUp(value, durationMs)}</>;
}
