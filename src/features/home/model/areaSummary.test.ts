import { describe, expect, it } from 'vitest';
import { SignalStatus, type SignalSummary } from '@/features/signals/types';
import { summarizeArea } from './areaSummary';

const now = new Date('2026-12-11T12:00:00Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

let next = 0;
const signal = (overrides: Partial<SignalSummary>): SignalSummary => ({
  id: `s${++next}`,
  title: 'Lamba',
  categoryId: 'c-lighting',
  latitude: 39.77,
  longitude: 30.52,
  areaPath: 'Tepebaşı',
  status: SignalStatus.Active,
  institutionStatus: 0 as SignalSummary['institutionStatus'],
  reportCount: 1,
  contributorCount: 1,
  confirmationCount: 0,
  resolvedVoteCount: 0,
  firstObservedAt: daysAgo(20),
  lastObservedAt: daysAgo(20),
  ...overrides,
});

describe('summarizeArea', () => {
  it('counts the open signals, leaving out resolved and archived ones', () => {
    const summary = summarizeArea(
      [
        signal({ status: SignalStatus.Emerging }),
        signal({ status: SignalStatus.Stabilizing }),
        signal({ status: SignalStatus.Resolved }),
        signal({ status: SignalStatus.Archived }),
      ],
      now,
    );

    expect(summary.open).toBe(2);
  });

  it('ranks the top three categories by count, a tie broken by category id', () => {
    const summary = summarizeArea(
      [
        signal({ categoryId: 'c-roads' }),
        signal({ categoryId: 'c-roads' }),
        signal({ categoryId: 'c-water' }),
        signal({ categoryId: 'c-lighting' }),
        signal({ categoryId: 'c-parks' }),
      ],
      now,
    );

    expect(summary.topCategories).toEqual([
      { categoryId: 'c-roads', count: 2 },
      { categoryId: 'c-lighting', count: 1 },
      { categoryId: 'c-parks', count: 1 },
    ]);
  });

  it('counts the signals confirmed this week and leaves out one confirmed 8 days ago', () => {
    const summary = summarizeArea(
      [
        signal({ confirmationCount: 2, lastObservedAt: daysAgo(2) }),
        signal({ confirmationCount: 1, lastObservedAt: daysAgo(8) }),
        signal({ confirmationCount: 0, lastObservedAt: daysAgo(1) }),
      ],
      now,
    );

    expect(summary.confirmedThisWeek).toBe(1);
  });
});
