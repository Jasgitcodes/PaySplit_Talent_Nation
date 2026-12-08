/** Accent colours accepted by the API (enum in CreateWalletDto). */
export const ACCENT_COLORS = ['green', 'orange', 'purple', 'blue', 'red', 'yellow', 'teal', 'pink'] as const;
export type AccentColor = (typeof ACCENT_COLORS)[number];

export const ACCENT_COLOR_HEX: Record<AccentColor, string> = {
  green: '#4CAF50',
  orange: '#F79009',
  purple: '#7A5AF8',
  blue: '#26A4FF',
  red: '#F04438',
  yellow: '#FDB022',
  teal: '#15B79E',
  pink: '#EE46BC',
};

/** A wallet as listed by GET /wallets. Amounts are in kobo. Body undocumented beyond these fields. */
export interface Wallet {
  id: string;
  name: string;
  categoryId?: string;
  accentColor?: AccentColor | string;
  targetAmount?: number | null;
  balance?: number;
  [key: string]: unknown;
}

/** POST /wallets */
export interface CreateWalletDto {
  name: string;
  categoryId: string;
  accentColor: AccentColor;
  /** Kobo; null = "No targeted amount". */
  targetAmount: number | null;
}

/** PATCH /wallets/:id — every field optional; targetAmount null removes the target. */
export type UpdateWalletDto = Partial<CreateWalletDto>;

/** POST /wallets/:id/move — kobo back to the salary account. */
export interface MoveWalletFundsDto {
  amount: number;
}

export type WalletActivityDirection = 'all' | 'in' | 'out';
export type WalletTransactionFilter = 'all' | 'allocated' | 'moved';

export interface WalletActivityParams {
  page?: number;
  limit?: number;
  direction?: WalletActivityDirection;
  search?: string;
}

export interface WalletTransactionParams {
  page?: number;
  limit?: number;
  filter?: WalletTransactionFilter;
  search?: string;
}
