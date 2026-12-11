import { describe, expect, it } from 'vitest';
import { InstitutionStatus, SignalStatus, type SignalSummary } from '@/features/signals/types';
import { summarizeCity } from './citySummary';

const now = new Date('2026-12-11T12:00:00Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

let next = 0;
const signal = (overrides: Partial<SignalSummary>): SignalSummary => ({
  id: `s${++next}`,
  title: 'Lamba',
  categoryId: 'c',
  latitude: 39.7,
  longitude: 30.5,
  areaPath: 'Tepebaşı',
  status: SignalStatus.Active,
  institutionStatus: InstitutionStatus.None,
  reportCount: 1,
  contributorCount: 1,
  confirmationCount: 0,
  resolvedVoteCount: 0,
  firstObservedAt: daysAgo(30),
  lastObservedAt: daysAgo(1),
  ...overrides,
});

describe('summarizeCity', () => {
  it('spreads the signals first seen in the last 7 days over the days, today last', () => {
    const { weeklySpark } = summarizeCity(
      [
        signal({ firstObservedAt: daysAgo(0) }),
        signal({ firstObservedAt: daysAgo(0) }),
        signal({ firstObservedAt: daysAgo(6) }),
        signal({ firstObservedAt: daysAgo(7) }),
      ],
      now,
    );

    expect(weeklySpark).toEqual([1, 0, 0, 0, 0, 0, 2]);
  });

  it('gives the resolved share and the share an institution responded to', () => {
    const summary = summarizeCity(
      [
        signal({ status: SignalStatus.Resolved, institutionStatus: InstitutionStatus.Resolved }),
        signal({ status: SignalStatus.Monitoring }),
        signal({ institutionStatus: InstitutionStatus.Acknowledged }),
        signal({}),
      ],
      now,
    );

    expect(summary.resolvedShare).toBe(0.5);
    expect(summary.respondedShare).toBe(0.5);
  });

  it('has no shares without signals', () => {
    expect(summarizeCity([], now)).toMatchObject({
      resolvedShare: 0,
      respondedShare: 0,
      weeklySpark: [0, 0, 0, 0, 0, 0, 0],
    });
  });
});
