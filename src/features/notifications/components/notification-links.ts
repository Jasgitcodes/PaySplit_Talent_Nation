import type { AppNotification } from '../types/notification.types';

/**
 * Where "View" on a notification goes. `account` = open the account details dialog.
 * Types seen on the dev API: kyc_approved, salary_account_issued, setup_completed.
 */
export type NotificationTarget = { kind: 'route'; to: string } | { kind: 'account' } | null;

export function notificationTarget(notification: AppNotification): NotificationTarget {
  const type = notification.type.toLowerCase();
  if (type.startsWith('salary_account')) return { kind: 'account' };
  if (type.startsWith('kyc')) {
    return notification.data?.nextStep === 'setup' ? { kind: 'route', to: '/app/split-rules' } : { kind: 'route', to: '/app/kyc' };
  }
  if (/setup|rule/.test(type)) return { kind: 'route', to: '/app/split-rules' };
  if (/wallet/.test(type)) return { kind: 'route', to: '/app/transactions?type=wallet' };
  if (/beneficiar|transfer/.test(type)) return { kind: 'route', to: '/app/transactions?type=beneficiary' };
  if (/salary|split|credit|payment/.test(type)) return { kind: 'route', to: '/app/transactions' };
  return null;
}

/** "2h ago", "Dec 8" */
export function timeAgo(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const minutes = Math.round((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
