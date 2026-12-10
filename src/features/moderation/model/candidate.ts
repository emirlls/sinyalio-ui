import type { SignalCandidate } from '../types';

/** The suggested signal the approve form starts on; null starts a new signal. */
export const initialSignalChoice = (candidates: SignalCandidate[] | undefined) =>
  candidates?.find((candidate) => candidate.isSuggested)?.id ?? null;

/** Why a signal was offered: how far, how recently seen, and how alike the titles are. */
export const candidateReasons = (candidate: SignalCandidate) => ({
  distance: candidate.distanceMeters,
  days: candidate.daysSinceLastSeen,
  textPercent: Math.round(candidate.textSimilarity * 100),
});
