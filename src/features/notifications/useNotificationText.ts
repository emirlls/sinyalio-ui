import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { notificationView } from './model/notificationView';
import type { NotificationType } from './types';

interface NotificationLike {
  type: NotificationType;
  subjectId: string;
  subject: string | null;
  signalStatus: number | null;
}

/** One sentence for a notification, in the current language. */
export const useNotificationText = () => {
  const { t } = useTranslation();
  return useCallback(
    (notification: NotificationLike) => {
      const view = notificationView(notification);
      return t(view.key as never, {
        subject: view.subject,
        status: view.statusKey ? t(`signals.status.${view.statusKey}`) : '',
      }) as string;
    },
    [t],
  );
};
