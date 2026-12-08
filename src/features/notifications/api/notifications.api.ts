import { apiClient } from '../../../lib/api-client';
import { toPage } from '../../../lib/pagination';
import { pickNumber } from '../../../lib/pick';
import type { AppNotification, NotificationList, NotificationListParams } from '../types/notification.types';

export const notificationsApi = {
  /** Body: `{ data, pagination, unreadCount }`. */
  list: (params: NotificationListParams = {}) =>
    apiClient.get<unknown>('/api/v1/notifications', { params }).then((r): NotificationList => {
      const page = toPage<AppNotification>(r.data, params);
      return { items: page.items, total: page.total, unreadCount: pickNumber(r.data, 'unreadCount') ?? 0 };
    }),

  markRead: (id: string) =>
    apiClient.post<unknown>(`/api/v1/notifications/${encodeURIComponent(id)}/read`).then(() => undefined),

  markAllRead: () => apiClient.post<unknown>('/api/v1/notifications/read-all').then(() => undefined),
};
