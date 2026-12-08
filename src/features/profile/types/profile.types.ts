/** The four notification topics, each toggled per channel. */
export const NOTIFICATION_TOPICS = ['salaryReceived', 'splitCompleted', 'transferUpdates', 'accountUpdates'] as const;
export type NotificationTopic = (typeof NOTIFICATION_TOPICS)[number];

export const NOTIFICATION_CHANNELS = ['push', 'sms', 'email'] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export type ChannelPreferences = Record<NotificationTopic, boolean>;
export type NotificationPreferences = Record<NotificationChannel, ChannelPreferences>;

/** PUT /users/me/notification-preferences is partial: send only what changed. */
export type UpdateNotificationPreferencesDto = Partial<Record<NotificationChannel, Partial<ChannelPreferences>>>;

/** PATCH /users/me. Names are locked once KYC is approved (409 NAME_LOCKED). */
export interface UpdateMeDto {
  firstName?: string;
  lastName?: string;
  /** International format (+2348031234567), or local format for the KYC country. */
  phoneNumber?: string;
}

/** POST /auth/password/change */
export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
