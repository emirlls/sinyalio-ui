import type { SignalAreaStats } from '@/features/signals/types';

/** Resolved or monitored, out of all the area's signals; 0..1. */
export const resolvedShare = ({ total, resolved }: Pick<SignalAreaStats, 'total' | 'resolved'>) =>
  total === 0 ? 0 : resolved / total;
