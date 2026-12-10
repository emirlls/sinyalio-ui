import type { SignalSummary } from '@/features/signals/types';
/** Sinyalio.Enums.ReportStatus: where the report is in its owner's hands. */
export const ReportStatus = {
  Draft: 0,
  Submitted: 1,
  Withdrawn: 2,
} as const;
export type ReportStatus = (typeof ReportStatus)[keyof typeof ReportStatus];

/** Sinyalio.Enums.ModerationStatus: what moderators decided about a submitted report. */
export const ModerationStatus = {
  NotSubmitted: 0,
  Pending: 1,
  Approved: 2,
  Rejected: 3,
  ChangesRequested: 4,
} as const;
export type ModerationStatus = (typeof ModerationStatus)[keyof typeof ModerationStatus];

/** Sinyalio.Enums.ReportVisibility: a public report may join a public signal; a private one only reaches moderators. */
export const ReportVisibility = {
  Public: 0,
  Private: 1,
} as const;
export type ReportVisibility = (typeof ReportVisibility)[keyof typeof ReportVisibility];

/** Sinyalio.Enums.ModerationReason: why a moderator rejected a report or sent it back; shown to its owner. */
export const ModerationReason = {
  Spam: 0,
  PersonalData: 1,
  Offensive: 2,
  Duplicate: 3,
  WrongCategory: 4,
  InsufficientDetail: 5,
  OutOfScope: 6,
  Other: 7,
} as const;
export type ModerationReason = (typeof ModerationReason)[keyof typeof ModerationReason];

/** ModerationConstants.NoteMaxLength. */
export const MODERATION_NOTE_MAX_LENGTH = 1000;

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface ReportAttachment {
  id: string;
  contentType: string;
  size: number;
  width: number;
  height: number;
}

/** A report as its owner sees it (MyReportDto), exact place included. */
export interface MyReport extends GeoPoint {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  subCategoryId: string | null;
  observedAt: string;
  visibility: ReportVisibility;
  status: ReportStatus;
  moderationStatus: ModerationStatus;
  /** Why the last decision went against the report. */
  moderationReason: ModerationReason | null;
  /** The moderator's note with the last decision. */
  moderationNote: string | null;
  areaId: string;
  /** e.g. "Caferağa Mahallesi, Kadıköy, İstanbul". */
  areaPath: string;
  creationTime: string;
  submittedAt: string | null;
  withdrawnAt: string | null;
  attachments: ReportAttachment[];
}

/** ReportSaveDto: what a draft is created or updated with. */
export interface ReportSave extends GeoPoint {
  title: string;
  description: string;
  categoryId: string;
  subCategoryId: string | null;
  /** ISO 8601, UTC. */
  observedAt: string;
  visibility: ReportVisibility;
}

/** The API's limits (ReportConstants, ReportOptions defaults). */
export const ReportLimits = {
  titleMin: 5,
  titleMax: 120,
  descriptionMin: 10,
  descriptionMax: 2000,
  maxObservedAgeDays: 90,
  maxAttachments: 4,
  maxAttachmentMegabytes: 10,
} as const;

/** The photo types the API keeps; it recognizes them by their content, this only filters the file dialog. */
export const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp';

/** A published signal the report may already be part of; the distance is rounded to 50 m. */
export interface SimilarSignal extends SignalSummary {
  distanceMeters: number;
}
