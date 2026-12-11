/** Sinyalio.Enums.ScreeningFlag: why a report reached a moderator; the values combine as bits. */
export const ScreeningFlag = {
  None: 0,
  PersonalData: 1,
  AbusiveLanguage: 2,
  Burst: 4,
  Probation: 8,
  Flagged: 16,
} as const;

export type ScreeningReason = 'personalData' | 'abusiveLanguage' | 'burst' | 'probation' | 'flagged';

const order: [number, ScreeningReason][] = [
  [ScreeningFlag.PersonalData, 'personalData'],
  [ScreeningFlag.AbusiveLanguage, 'abusiveLanguage'],
  [ScreeningFlag.Burst, 'burst'],
  [ScreeningFlag.Probation, 'probation'],
  [ScreeningFlag.Flagged, 'flagged'],
];

/** The reasons set in `flags`, as locale keys under `moderation.screening`. */
export const screeningReasons = (flags: number): ScreeningReason[] =>
  order.filter(([bit]) => (flags & bit) !== 0).map(([, reason]) => reason);
