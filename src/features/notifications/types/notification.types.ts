/** GET /notifications item (verified against the dev API). */
export interface AppNotification {
  id: string;
  /** "kyc_approved", "salary_account_issued", "setup_completed", ... */
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  read: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationListParams {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}

export interface NotificationList {
  items: AppNotification[];
  total: number;
  unreadCount: number;
}
