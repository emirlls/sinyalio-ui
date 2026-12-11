import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { notificationView } from './model/notificationView';
import type { LiveNotification } from './types';
import { useNotificationText } from './useNotificationText';

/** A short message when a notification arrives while the site is open; not on the page it is about. */
export const useNotificationToast = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const text = useNotificationText();
  return useCallback(
    (notification: LiveNotification) => {
      const { to } = notificationView(notification);
      if (to === pathname) return;
      toast(text(notification), { action: { label: t('notifications.open'), onClick: () => navigate(to) } });
    },
    [navigate, pathname, t, text],
  );
};
