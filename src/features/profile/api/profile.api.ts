import { apiClient } from '../../../lib/api-client';
import { toNotificationPreferences, toProfileView } from './profile.normalize';
import type { AuthSessionResponse } from '../../auth/types/auth.types';
import type {
  ChangePasswordDto,
  NotificationPreferences,
  UpdateMeDto,
  UpdateNotificationPreferencesDto,
} from '../types/profile.types';

export const profileApi = {
  getProfile: () => apiClient.get<unknown>('/api/v1/users/me/profile').then((r) => toProfileView(r.data)),

  updateMe: (dto: UpdateMeDto) => apiClient.patch<unknown>('/api/v1/users/me', dto).then((r) => r.data),

  getNotificationPreferences: () =>
    apiClient
      .get<unknown>('/api/v1/users/me/notification-preferences')
      .then((r) => toNotificationPreferences(r.data) ?? null),

  updateNotificationPreferences: (dto: UpdateNotificationPreferencesDto) =>
    apiClient
      .put<unknown>('/api/v1/users/me/notification-preferences', dto)
      .then((r): NotificationPreferences | null => toNotificationPreferences(r.data) ?? null),

  /** PNG, JPG or WebP up to 5MB. Axios sets the multipart Content-Type (with boundary). */
  uploadProfileImage: (file: File) => {
    const form = new FormData();
    form.append('image', file);
    return apiClient.put<unknown>('/api/v1/users/me/profile-image', form).then((r) => r.data);
  },

  removeProfileImage: () => apiClient.delete<unknown>('/api/v1/users/me/profile-image').then(() => undefined),

  /** Signs out other sessions and returns a fresh access token for this device. */
  changePassword: (dto: ChangePasswordDto) =>
    apiClient.post<Partial<AuthSessionResponse>>('/api/v1/auth/password/change', dto).then((r) => r.data),
};
