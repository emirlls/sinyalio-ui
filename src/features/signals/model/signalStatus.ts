import type { BadgeTone } from '@/shared/ui/Badge';
import { SignalStatus } from '../types';

export type SignalStatusKey = 'emerging' | 'active' | 'stabilizing' | 'resolved' | 'monitoring' | 'archived';

const views: Record<SignalStatus, { key: SignalStatusKey; tone: BadgeTone }> = {
  [SignalStatus.Emerging]: { key: 'emerging', tone: 'info' },
  [SignalStatus.Active]: { key: 'active', tone: 'danger' },
  [SignalStatus.Stabilizing]: { key: 'stabilizing', tone: 'warning' },
  [SignalStatus.Resolved]: { key: 'resolved', tone: 'success' },
  [SignalStatus.Monitoring]: { key: 'monitoring', tone: 'accent' },
  [SignalStatus.Archived]: { key: 'archived', tone: 'neutral' },
};

/** The label key (under `signals.status`) and badge tone of a status. */
export const signalStatusView = (status: SignalStatus) => views[status];

export type StatusFilter = 'open' | 'resolved' | 'all';

/** The explore page's status filter as the statuses the API takes; "all" sends none. */
export const statusesFor = (filter: StatusFilter): SignalStatus[] | undefined =>
  filter === 'open'
    ? [SignalStatus.Emerging, SignalStatus.Active, SignalStatus.Stabilizing]
    : filter === 'resolved'
      ? [SignalStatus.Resolved, SignalStatus.Monitoring]
      : undefined;

export type PeriodFilter = 'd7' | 'd30' | 'd90' | 'all';

/** The earliest last-observation a period keeps, as an ISO string; "all" keeps everything. */
export const periodStart = (period: PeriodFilter, now = new Date()) => {
  if (period === 'all') return undefined;
  const days = { d7: 7, d30: 30, d90: 90 }[period];
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
};
