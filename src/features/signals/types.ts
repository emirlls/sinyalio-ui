/** Sinyalio.Enums.SignalStatus: what the community observes. */
export const SignalStatus = {
  Emerging: 0,
  Active: 1,
  Stabilizing: 2,
  Resolved: 3,
  Monitoring: 4,
  Archived: 5,
} as const;
export type SignalStatus = (typeof SignalStatus)[keyof typeof SignalStatus];

/** A signal on the map or in a list; its point is a generalized centre. */
export interface SignalSummary {
  id: string;
  title: string;
  categoryId: string;
  latitude: number;
  longitude: number;
  areaPath: string;
  status: SignalStatus;
  reportCount: number;
  /** Independent people still affected: reporters and those who said “me too”, less those who said it is fixed. */
  contributorCount: number;
  confirmationCount: number;
  resolvedVoteCount: number;
  firstObservedAt: string;
  lastObservedAt: string;
}

export interface Signal extends SignalSummary {
  summary: string | null;
  lastCalculatedAt: string | null;
}

/** A public report under its signal: no owner, place or photos. */
export interface PublicSignalReport {
  id: string;
  title: string;
  description: string;
  observedAt: string;
  areaPath: string;
  /** The signed-in person wrote it. */
  isMine: boolean;
  /** The signed-in person flagged it and no moderator has decided since. */
  flaggedByMe: boolean;
}

/** Sinyalio.Enums.FlagReason: why a citizen thinks a report should not be public. */
export const FlagReason = { PersonalData: 0, Abusive: 1, Misleading: 2, Other: 3 } as const;
export type FlagReason = (typeof FlagReason)[keyof typeof FlagReason];

/** Server limit (ModerationConstants.FlagNoteMaxLength). */
export const FLAG_NOTE_MAX_LENGTH = 500;

export interface FlagReport {
  reason: FlagReason;
  note: string | null;
}

export interface BoundsQuery {
  minLatitude: number;
  minLongitude: number;
  maxLatitude: number;
  maxLongitude: number;
}

/** Sinyalio.Enums.ConfirmationType: a person's answer from their own experience (spec §3.3). */
export const ConfirmationType = { Experiencing: 0, Ongoing: 1, Resolved: 2, NotExperienced: 3 } as const;
export type ConfirmationType = (typeof ConfirmationType)[keyof typeof ConfirmationType];

/** The signed-in person's own part in a signal. */
export interface MySignalParticipation {
  confirmation: ConfirmationType | null;
  confirmedObservedAt: string | null;
  following: boolean;
  /** One of my reports is in this signal: "resolved" is the only answer I can give. */
  isReporter: boolean;
}

export interface ConfirmSignal {
  type: ConfirmationType;
  comment: string | null;
  /** Empty means now. */
  observedAt: string | null;
}

/** SignalConstants.ConfirmationCommentMaxLength. */
export const CONFIRMATION_COMMENT_MAX_LENGTH = 500;

/** SignalOptions.MaxMapResults: the most signals one map request returns. */
export const MAX_MAP_RESULTS = 500;

/** A moderator's wording of a signal (SignalConstants). */
export interface UpdateSignalText {
  title: string;
  /** Empty clears it. */
  summary: string | null;
}

export const SignalTextLimits = { titleMin: 5, titleMax: 120, summaryMax: 2000 } as const;

/** An area's published signals in figures, counted over all of them (SignalAreaStatsDto). */
export interface SignalAreaStats {
  total: number;
  open: number;
  resolved: number;
  /** "The problem is gone" votes on the area's signals. */
  resolvedVotes: number;
  /** Signals someone confirmed whose last sighting was in the past 7 days. */
  confirmedThisWeek: number;
  /** Signals first seen on each of the last 7 days (UTC), oldest first, today last. */
  newPerDay: number[];
  /** The three categories with the most signals, most first. */
  topCategories: { categoryId: string; count: number }[];
}
