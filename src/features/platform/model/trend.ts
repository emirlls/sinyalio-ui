export interface Trend {
  direction: 'up' | 'down' | 'flat';
  /** Change against the previous period, rounded; null when the previous period had nothing to compare with. */
  percent: number | null;
}

export const trend = (current: number, previous: number): Trend => ({
  direction: current > previous ? 'up' : current < previous ? 'down' : 'flat',
  percent: previous === 0 ? null : Math.round(((current - previous) / previous) * 100),
});
