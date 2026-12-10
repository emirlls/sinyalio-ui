import type { SignalStatus } from '@/features/signals/types';

/** Sinyalio.Enums.NotificationType: why the person was told something. */
export const NotificationType = {
  ReportApproved: 0,
  ReportRejected: 1,
  ReportChangesRequested: 2,
  ReportUnpublished: 3,
  ReportMoved: 4,
  SignalStatusChanged: 5,
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

/** A stored notification; the subject is the report or the signal, by type. */
export interface AppNotification {
  id: string;
  type: NotificationType;
  subjectId: string;
  subject: string | null;
  signalId: string | null;
  signalStatus: SignalStatus | null;
  isRead: boolean;
  creationTime: string;
}

/** What the live stream says the moment a notification is stored. */
export interface LiveNotification {
  notificationId: string;
  type: NotificationType;
  subjectId: string;
  subject: string | null;
  signalId: string | null;
  signalStatus: SignalStatus | null;
}

export interface NotificationPreference {
  emailEnabled: boolean;
}
