import { describe, expect, it } from 'vitest';
import type { SignalCandidate } from '../types';
import { candidateReasons, initialSignalChoice } from './candidate';

const candidate = (id: string, extra: Partial<SignalCandidate> = {}) =>
  ({
    id,
    distanceMeters: 164,
    daysSinceLastSeen: 2,
    textSimilarity: 0.734,
    score: 0.8,
    isSuggested: false,
    ...extra,
  }) as SignalCandidate;

describe('initialSignalChoice', () => {
  it('starts on the suggested signal', () => {
    expect(initialSignalChoice([candidate('a'), candidate('b', { isSuggested: true })])).toBe('b');
  });

  it('starts on a new signal when nothing is suggested', () => {
    expect(initialSignalChoice([candidate('a')])).toBeNull();
    expect(initialSignalChoice(undefined)).toBeNull();
  });
});

describe('candidateReasons', () => {
  it('gives distance, days and title similarity as a whole percentage', () => {
    expect(candidateReasons(candidate('a'))).toEqual({ distance: 164, days: 2, textPercent: 73 });
  });
});
