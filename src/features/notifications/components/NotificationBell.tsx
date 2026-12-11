import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { formatDateTime } from '@/shared/lib/datetime';
import { cn } from '@/shared/lib/cn';
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@/shared/ui/Menu';
import { notificationView } from '../model/notificationView';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from '../queries';
import type { AppNotification } from '../types';
import { useNotificationText } from '../useNotificationText';

const MAX_BADGE = 9;

/** What happened to the person's reports and followed signals: an unread badge and the latest notifications. */
export function NotificationBell() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const unread = useUnreadNotificationCount().data ?? 0;
  const notifications = useNotifications(open);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const text = useNotificationText();

  const choose = (notification: AppNotification) => {
    if (!notification.isRead) markRead.mutate(notification.id);
    void navigate(notificationView(notification).to);
  };

  return (
    <Menu open={open} onOpenChange={setOpen}>
      <MenuTrigger
        className="relative grid size-10 place-items-center rounded-xl text-muted outline-none hover:bg-surface-2 hover:text-foreground focus-visible:ring-4 focus-visible:ring-primary-soft"
        aria-label={unread ? t('notifications.titleUnread', { count: unread }) : t('notifications.title')}
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground">
            {unread > MAX_BADGE ? `${MAX_BADGE}+` : unread}
          </span>
        )}
      </MenuTrigger>
      <MenuContent align="end" className="w-80">
        <div className="flex items-center justify-between">
          <MenuLabel>{t('notifications.title')}</MenuLabel>
          {unread > 0 && (
            <button
              type="button"
              onClick={() => markAllRead.mutate(undefined)}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-primary hover:bg-primary-soft"
            >
              <CheckCheck className="size-3.5" /> {t('notifications.markAllRead')}
            </button>
          )}
        </div>
        <MenuSeparator />
        {notifications.data?.length ? (
          <div className="max-h-96 overflow-y-auto">
            {notifications.data.map((notification) => (
              <MenuItem key={notification.id} onSelect={() => choose(notification)}>
                <span className="min-w-0 flex-1">
                  <span className={cn('block text-sm', !notification.isRead && 'font-semibold')}>
                    {text(notification)}
                  </span>
                  <span className="block text-xs text-muted">
                    {formatDateTime(notification.creationTime)}
                  </span>
                </span>
                {!notification.isRead && (
                  <span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                )}
              </MenuItem>
            ))}
          </div>
        ) : (
          <p className="px-2.5 py-6 text-center text-sm text-muted">
            {notifications.isLoading ? t('notifications.loading') : t('notifications.empty')}
          </p>
        )}
      </MenuContent>
    </Menu>
  );
}
