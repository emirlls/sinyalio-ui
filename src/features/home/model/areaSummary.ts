import { statusesFor } from '@/features/signals/model/signalStatus';
import type { SignalStatus, SignalSummary } from '@/features/signals/types';

export interface AreaSummaryFacts {
  open: number;
  topCategories: { categoryId: string; count: number }[];
  /** Signals someone said "me too" to whose last sighting was in the past 7 days. */
  confirmedThisWeek: number;
}

const WEEK_MS = 7 * 86_400_000;
const openStatuses = new Set<SignalStatus>(statusesFor('open'));

/** What "Find your area" says about an area, from the signals listed for it. */
export const summarizeArea = (signals: SignalSummary[], now: Date): AreaSummaryFacts => {
  const counts = new Map<string, number>();
  signals.forEach((s) => counts.set(s.categoryId, (counts.get(s.categoryId) ?? 0) + 1));
  const topCategories = [...counts]
    .map(([categoryId, count]) => ({ categoryId, count }))
    .sort((a, b) => b.count - a.count || a.categoryId.localeCompare(b.categoryId))
    .slice(0, 3);
  const weekStart = now.getTime() - WEEK_MS;

  return {
    open: signals.filter((s) => openStatuses.has(s.status)).length,
    topCategories,
    confirmedThisWeek: signals.filter(
      (s) => s.confirmationCount > 0 && new Date(s.lastObservedAt).getTime() >= weekStart,
    ).length,
  };
};
