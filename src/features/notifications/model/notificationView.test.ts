import { describe, expect, it } from 'vitest';
import { SignalStatus } from '@/features/signals/types';
import { NotificationType, type AppNotification } from '../types';
import { notificationView } from './notificationView';

const notification = (type: NotificationType, extra: Partial<AppNotification> = {}): AppNotification => ({
  id: 'n1',
  type,
  subjectId: 's1',
  subject: 'Cadde lambaları yanmıyor',
  signalId: null,
  signalStatus: null,
  isRead: false,
  creationTime: '2026-12-10T12:00:00Z',
  ...extra,
});

describe('notificationView', () => {
  it.each([
    [NotificationType.ReportApproved, 'reportApproved'],
    [NotificationType.ReportRejected, 'reportRejected'],
    [NotificationType.ReportChangesRequested, 'reportChangesRequested'],
    [NotificationType.ReportUnpublished, 'reportUnpublished'],
    [NotificationType.ReportMoved, 'reportMoved'],
  ])('opens the owner’s report for a report notification (%s)', (type, key) => {
    expect(notificationView(notification(type, { signalId: 'g1' }))).toEqual({
      key: `notifications.types.${key}`,
      subject: 'Cadde lambaları yanmıyor',
      statusKey: null,
      to: '/reports/s1',
    });
  });

  it('opens the signal and names its new status for a status change', () => {
    expect(
      notificationView(
        notification(NotificationType.SignalStatusChanged, {
          signalId: 's1',
          signalStatus: SignalStatus.Active,
        }),
      ),
    ).toEqual({
      key: 'notifications.types.signalStatusChanged',
      subject: 'Cadde lambaları yanmıyor',
      statusKey: 'active',
      to: '/signals/s1',
    });
  });
});
