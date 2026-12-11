import type { ModerationReason, MyReport, ReportVisibility } from '@/features/reports/types';
import type { SignalSummary } from '@/features/signals/types';

/** Sinyalio.Enums.ModerationCaseStatus: one submission of a report on its way through moderation. */
export const ModerationCaseStatus = { Open: 0, Resolved: 1, Cancelled: 2 } as const;
export type ModerationCaseStatus = (typeof ModerationCaseStatus)[keyof typeof ModerationCaseStatus];

/** Sinyalio.Enums.ModerationDecision. */
export const ModerationDecision = {
  Approved: 0,
  Rejected: 1,
  ChangesRequested: 2,
  AutoPublished: 3,
} as const;
export type ModerationDecision = (typeof ModerationDecision)[keyof typeof ModerationDecision];

export interface ModerationQueueItem {
  id: string;
  title: string;
  categoryId: string;
  subCategoryId: string | null;
  areaPath: string;
  visibility: ReportVisibility;
  observedAt: string;
  submittedAt: string;
  attachmentCount: number;
  /** ScreeningFlag bits: why the report reached a moderator. */
  reasons: number;
  flagCount: number;
  decision: ModerationDecision | null;
  resolvedAt: string | null;
}

/** Sinyalio.Dtos.Moderation.ModerationQueueView: the queue's tabs. */
export const ModerationQueueView = { NeedsReview: 0, RecentlyPublished: 1, Decided: 2 } as const;
export type ModerationQueueView = (typeof ModerationQueueView)[keyof typeof ModerationQueueView];

export interface ModerationCase {
  id: string;
  status: ModerationCaseStatus;
  decision: ModerationDecision | null;
  reason: ModerationReason | null;
  note: string | null;
  creationTime: string;
  resolvedAt: string | null;
  resolvedByUserName: string | null;
  /** ScreeningFlag bits: why this submission reached a moderator. */
  reasons: number;
  flagCount: number;
}

/** A report as a moderator reviews it: the exact place, its owner and every submission's outcome (newest first). */
export interface ModerationReport extends MyReport {
  ownerId: string;
  ownerUserName: string | null;
  /** The signal the published report counts towards. */
  signalId: string | null;
  /** The owner's reports wait for a moderator until one lifts the probation. */
  ownerOnProbation: boolean;
  /** ScreeningFlag bits of the newest case. */
  reasons: number;
  decision: ModerationDecision | null;
  cases: ModerationCase[];
}

/** A new decision, whatever was decided before. */
export interface ReviseReport {
  publish: boolean;
  reason: ModerationReason | null;
  note: string | null;
  signalId: string | null;
}

export interface ApproveReport {
  /** A corrected category; null keeps the reporter's. */
  categoryId: string | null;
  subCategoryId: string | null;
  note: string | null;
  /** The signal to join; null starts a new one. */
  signalId: string | null;
}

export interface DecisionBody {
  reason: ModerationReason;
  note: string | null;
}

/** A signal a report could join, and how far it is from the report's exact place. */
/** A signal a report could join, with the reasons it was offered. */
export interface SignalCandidate extends SignalSummary {
  distanceMeters: number;
  daysSinceLastSeen: number;
  /** Title similarity, 0 to 1. */
  textSimilarity: number;
  /** Overall fit, 0 to 1. */
  score: number;
  /** The best candidate when it fits well; the moderator still decides. */
  isSuggested: boolean;
}
