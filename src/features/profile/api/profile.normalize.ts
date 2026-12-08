import { asRecord, pickRecord, pickString, pickValue } from '../../../lib/pick';
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_TOPICS,
  type NotificationPreferences,
} from '../types/profile.types';

/**
 * GET /users/me/profile is undocumented beyond its summary ("user, account ID, member since,
 * tier, account details, income, notification preferences"), so read it defensively. The page
 * falls back to /auth/me, /salary-account and /setup/income for anything missing here.
 */
export interface ProfileView {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  countryCode?: string;
  accountId?: string;
  memberSince?: string;
  tier?: string;
  profileImageUrl?: string;
  kycStatus?: string;
  /** True once KYC is approved and the backend refuses name changes. */
  namesLocked: boolean;
  passwordUpdatedAt?: string;
  notificationPreferences?: NotificationPreferences;
}

export function toNotificationPreferences(value: unknown): NotificationPreferences | undefined {
  const source = pickRecord(value, 'notificationPreferences', 'preferences') ?? asRecord(value);
  if (!NOTIFICATION_CHANNELS.some((channel) => channel in source)) return undefined;
  const result = {} as NotificationPreferences;
  for (const channel of NOTIFICATION_CHANNELS) {
    const prefs = asRecord(source[channel]);
    result[channel] = Object.fromEntries(
      NOTIFICATION_TOPICS.map((topic) => [topic, prefs[topic] === true]),
    ) as NotificationPreferences[typeof channel];
  }
  return result;
}

export function toProfileView(payload: unknown): ProfileView {
  const root = asRecord(pickValue(payload, 'data') ?? payload);
  const user = pickRecord(root, 'user', 'profile') ?? root;
  const tier = pickValue(root, 'tier', 'user.tier', 'tierLevel');
  const kycStatus = pickString(root, 'kycStatus', 'user.kycStatus', 'verification.status', 'kyc.status');
  const locked = pickValue(root, 'namesLocked', 'nameLocked', 'user.namesLocked', 'user.nameLocked');

  return {
    firstName: pickString(user, 'firstName'),
    lastName: pickString(user, 'lastName'),
    email: pickString(user, 'email'),
    phoneNumber: pickString(user, 'phoneNumber', 'phone'),
    countryCode: pickString(user, 'countryCode', 'country.code', 'country'),
    accountId: pickString(root, 'accountId', 'user.accountId', 'accountCode', 'user.accountCode'),
    memberSince: pickString(root, 'memberSince', 'user.memberSince', 'createdAt', 'user.createdAt'),
    tier: tier === undefined || tier === null ? undefined : String(tier).replace(/^tier[\s_-]*/i, ''),
    profileImageUrl: pickString(root, 'profileImageUrl', 'user.profileImageUrl', 'avatarUrl', 'user.avatarUrl'),
    kycStatus,
    namesLocked: typeof locked === 'boolean' ? locked : kycStatus === 'approved',
    passwordUpdatedAt: pickString(root, 'passwordUpdatedAt', 'user.passwordUpdatedAt', 'security.passwordUpdatedAt', 'passwordChangedAt'),
    notificationPreferences: toNotificationPreferences(root),
  };
}
