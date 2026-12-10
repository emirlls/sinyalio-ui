import { api, SINYALIO_API } from '@/shared/api/http';
import type { ListResult } from '@/shared/api/types';
import type { AppNotification, NotificationPreference } from './types';

const base = `${SINYALIO_API}/notifications`;

export const notificationApi = {
  list: () => api.get<ListResult<AppNotification>>(base),
  unreadCount: () => api.get<number>(`${base}/unread-count`),
  markRead: (id: string) => api.post<void>(`${base}/${id}/read`),
  markAllRead: () => api.post<void>(`${base}/read-all`),
  getPreference: () => api.get<NotificationPreference>(`${base}/preference`),
  updatePreference: (body: NotificationPreference) =>
    api.put<NotificationPreference>(`${base}/preference`, body),
};
