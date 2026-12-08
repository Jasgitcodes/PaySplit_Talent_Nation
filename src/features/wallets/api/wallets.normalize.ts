import { asRecord, pickNumber, pickRecord, pickString, pickValue, type AnyRecord } from '../../../lib/pick';
import { toLinkedRule, type LinkedRule } from '../../split-rules/api/split-rule.normalize';
import { ACCENT_COLORS, type AccentColor } from '../types/wallet.types';

/** What the wallet cards and the wallet detail page render. Amounts in kobo. */
export interface WalletView {
  id: string;
  name: string;
  categoryId?: string;
  categoryName?: string;
  categorySlug?: string;
  accentColor: AccentColor;
  /** null = "No targeted amount". */
  targetAmount: number | null;
  balance: number;
  /** 0-100, or null without a target. */
  progressPercent: number | null;
  createdAt?: string;
  totalAllocated?: number;
  totalMovedBack?: number;
  linkedRule: LinkedRule | null;
  raw: AnyRecord;
}

const isAccentColor = (value: unknown): value is AccentColor =>
  typeof value === 'string' && (ACCENT_COLORS as readonly string[]).includes(value);

export function toWalletView(value: unknown): WalletView {
  const record = asRecord(value);
  const balance = pickNumber(record, 'availableBalance', 'balance', 'currentBalance') ?? 0;
  const rawTarget = pickNumber(record, 'targetAmount', 'target', 'goal.targetAmount', 'goal.target');
  const targetAmount = rawTarget && rawTarget > 0 ? rawTarget : null;

  // The API reports goal progress; fall back to balance ÷ target when it doesn't.
  const reported = pickNumber(record, 'progress', 'goalProgress', 'progressPercent', 'goal.progress', 'goal.percent');
  const progressPercent =
    targetAmount === null
      ? null
      : Math.min(100, Math.max(0, Math.round(reported ?? (balance / targetAmount) * 100)));

  const accent = pickValue(record, 'accentColor', 'color');
  const category = pickRecord(record, 'category');

  return {
    id: pickString(record, 'id') ?? '',
    name: pickString(record, 'name') ?? 'Wallet',
    categoryId: pickString(record, 'categoryId') ?? pickString(category, 'id'),
    categoryName: pickString(category, 'name') ?? pickString(record, 'categoryName', 'category'),
    categorySlug: pickString(category, 'slug') ?? pickString(record, 'categorySlug'),
    accentColor: isAccentColor(accent) ? accent : 'blue',
    targetAmount,
    balance,
    progressPercent,
    createdAt: pickString(record, 'createdAt', 'created'),
    totalAllocated: pickNumber(record, 'totalAllocated', 'totals.allocated', 'allocated'),
    totalMovedBack: pickNumber(record, 'totalMovedBack', 'totalMoved', 'totals.movedBack', 'movedBack'),
    linkedRule: toLinkedRule(pickValue(record, 'linkedRule', 'rule', 'splitRule')),
    raw: record,
  };
}

/** GET /wallets/:id may return the wallet bare or as `{ wallet, linkedRule, totals }`. */
export function toWalletDetail(payload: unknown): WalletView {
  const root = asRecord(payload);
  const nested = pickRecord(root, 'wallet');
  if (!nested) return toWalletView(root);
  return toWalletView({ ...root, ...nested, linkedRule: root.linkedRule ?? root.rule ?? nested.linkedRule });
}
