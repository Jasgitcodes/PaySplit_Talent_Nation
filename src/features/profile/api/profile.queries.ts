import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tokenStorage } from '../../../lib/token-storage';
import { authKeys } from '../../auth/api/auth.queries';
import { profileApi } from './profile.api';
import type { NotificationPreferences, UpdateNotificationPreferencesDto } from '../types/profile.types';

export const profileKeys = {
  all: ['profile'] as const,
  detail: () => [...profileKeys.all, 'detail'] as const,
  notifications: () => [...profileKeys.all, 'notification-preferences'] as const,
};

export function useProfileQuery() {
  return useQuery({ queryKey: profileKeys.detail(), queryFn: profileApi.getProfile });
}

/** Profile changes also show in the header and account dialog, which read /auth/me. */
function useInvalidateProfile() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: profileKeys.all }),
      queryClient.invalidateQueries({ queryKey: authKeys.me() }),
    ]);
}

export function useUpdateMeMutation() {
  const invalidate = useInvalidateProfile();
  return useMutation({ mutationFn: profileApi.updateMe, onSuccess: invalidate, meta: { successMessage: 'Profile saved' } });
}

export function useUploadProfileImageMutation() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: profileApi.uploadProfileImage,
    onSuccess: invalidate,
    meta: { successMessage: 'Profile photo updated' },
  });
}

export function useRemoveProfileImageMutation() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: profileApi.removeProfileImage,
    onSuccess: invalidate,
    meta: { successMessage: 'Profile photo removed' },
  });
}

export function useNotificationPreferencesQuery() {
  return useQuery({ queryKey: profileKeys.notifications(), queryFn: profileApi.getNotificationPreferences });
}

/** Optimistic: the switch flips at once and rolls back if the save fails. */
export function useUpdateNotificationPreferencesMutation() {
  const queryClient = useQueryClient();
  const key = profileKeys.notifications();
  return useMutation({
    mutationFn: profileApi.updateNotificationPreferences,
    onMutate: async (dto: UpdateNotificationPreferencesDto) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<NotificationPreferences | null>(key);
      if (previous) {
        const next = structuredClone(previous);
        for (const [channel, prefs] of Object.entries(dto) as Array<[keyof NotificationPreferences, object]>) {
          Object.assign(next[channel], prefs);
        }
        queryClient.setQueryData(key, next);
      }
      return { previous };
    },
    onError: (_error, _dto, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: (saved) => {
      if (saved) queryClient.setQueryData(key, saved);
    },
  });
}

export function useChangePasswordMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: profileApi.changePassword,
    meta: { successMessage: 'Password changed. Other devices have been signed out.' },
    onSuccess: (session) => {
      // Other sessions are signed out; keep this one on the fresh token, in the same storage.
      if (session?.accessToken) tokenStorage.replaceAccessToken(session.accessToken);
      return queryClient.invalidateQueries({ queryKey: profileKeys.detail() });
    },
  });
}
