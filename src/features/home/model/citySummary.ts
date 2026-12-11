import { statusesFor } from '@/features/signals/model/signalStatus';
import { InstitutionStatus, type SignalStatus, type SignalSummary } from '@/features/signals/types';

export interface CitySummary {
  /** Signals first seen on each of the last 7 days (UTC), oldest first, today last. */
  weeklySpark: number[];
  /** Resolved or monitored, out of all listed; 0..1. */
  resolvedShare: number;
  /** Signals an institution has said something about, out of all listed; 0..1. */
  respondedShare: number;
}

const DAY_MS = 86_400_000;
const resolved = new Set<SignalStatus>(statusesFor('resolved'));

const startOfDay = (date: Date) => Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

/** The "My city" tiles' figures, from the signals listed for the city. */
export const summarizeCity = (signals: SignalSummary[], now: Date): CitySummary => {
  const today = startOfDay(now);
  const weeklySpark = [0, 0, 0, 0, 0, 0, 0];
  signals.forEach((s) => {
    const daysAgo = Math.round((today - startOfDay(new Date(s.firstObservedAt))) / DAY_MS);
    if (daysAgo >= 0 && daysAgo < 7) weeklySpark[6 - daysAgo]++;
  });
  const share = (count: number) => (signals.length === 0 ? 0 : count / signals.length);

  return {
    weeklySpark,
    resolvedShare: share(signals.filter((s) => resolved.has(s.status)).length),
    respondedShare: share(signals.filter((s) => s.institutionStatus !== InstitutionStatus.None).length),
  };
};
