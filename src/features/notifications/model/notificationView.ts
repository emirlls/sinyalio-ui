import { signalStatusView, type SignalStatusKey } from '@/features/signals/model/signalStatus';
import { reportPath, signalPath } from '@/shared/config/paths';
import { NotificationType } from '../types';

const typeKeys: Record<NotificationType, string> = {
  [NotificationType.ReportApproved]: 'reportApproved',
  [NotificationType.ReportRejected]: 'reportRejected',
  [NotificationType.ReportChangesRequested]: 'reportChangesRequested',
  [NotificationType.ReportUnpublished]: 'reportUnpublished',
  [NotificationType.ReportMoved]: 'reportMoved',
  [NotificationType.SignalStatusChanged]: 'signalStatusChanged',
};

interface NotificationLike {
  type: NotificationType;
  subjectId: string;
  subject: string | null;
  signalStatus: number | null;
}

/**
 * The text key (under `notifications.types`), its subject and status, and the page a notification opens: the owner's
 * report for everything about a report, the signal for a status change.
 */
export const notificationView = (notification: NotificationLike) => {
  const signal = notification.type === NotificationType.SignalStatusChanged;
  const statusKey: SignalStatusKey | null =
    signal && notification.signalStatus !== null
      ? signalStatusView(notification.signalStatus as Parameters<typeof signalStatusView>[0]).key
      : null;
  return {
    key: `notifications.types.${typeKeys[notification.type]}`,
    subject: notification.subject ?? '',
    statusKey,
    to: signal ? signalPath(notification.subjectId) : reportPath(notification.subjectId),
  };
};
