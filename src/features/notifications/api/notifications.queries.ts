import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from './notifications.api';
import { dashboardKeys } from '../../setup/api/setup.queries';
import type { NotificationListParams } from '../types/notification.types';

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (params: NotificationListParams) => [...notificationKeys.all, 'list', params] as const,
};

/** Bell panel and the dashboard hero carousel share this request. */
export const NOTIFICATION_FEED_PARAMS: NotificationListParams = { limit: 10 };

export function useNotificationsQuery(params: NotificationListParams = NOTIFICATION_FEED_PARAMS) {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: () => notificationsApi.list(params),
    // Keep the bell badge reasonably fresh without a websocket.
    refetchInterval: 60 * 1000,
  });
}

function useInvalidateNotifications() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
      // The summary carries `unreadNotifications`.
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
    ]);
}

export function useMarkNotificationReadMutation() {
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: invalidate,
    meta: { errorToast: "Couldn't mark that notification as read." },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: invalidate,
    meta: { successMessage: 'All notifications marked as read', errorToast: "Couldn't mark your notifications as read." },
  });
}
