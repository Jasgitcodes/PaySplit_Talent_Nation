import { asRecord, pickNumber, pickString, type AnyRecord } from '../../../lib/pick';

export type EntryDirection = 'in' | 'out';

/**
 * One row of "All Wallet Activity", "Wallet Transaction History" or a beneficiary's
 * "Transfer History". Amount is in kobo and always positive; `direction` gives the sign.
 */
export interface LedgerEntry {
  id: string;
  reference: string;
  /** "Dec Trip Fund Wallet", "Split from Salary", "Transfer from Talent Nation"... */
  title: string;
  category?: string;
  occurredAt?: string;
  status: string;
  amount: number;
  direction: EntryDirection;
  narration?: string;
  raw: AnyRecord;
}

// Checked in this order: "move_back", "wallet_to_salary", "beneficiary_transfer" are out; "split_allocation" is in.
const OUT_PATTERN = /(^out$|debit|move|withdraw|payout|transfer|to_salary)/i;
const IN_PATTERN = /(^in$|credit|alloc|split|deposit)/i;

function toDirection(record: AnyRecord, signedAmount: number, fallback: EntryDirection): EntryDirection {
  const hint = pickString(record, 'direction', 'flow', 'entryType', 'type', 'kind');
  if (hint && OUT_PATTERN.test(hint)) return 'out';
  if (hint && IN_PATTERN.test(hint)) return 'in';
  if (signedAmount < 0) return 'out';
  return fallback;
}

/** `fallbackDirection`: beneficiary transfers are always money out. */
export function toLedgerEntry(value: unknown, fallbackDirection: EntryDirection = 'in'): LedgerEntry {
  const record = asRecord(value);
  const signedAmount = pickNumber(record, 'amount', 'amountKobo', 'value') ?? 0;
  const reference = pickString(record, 'reference', 'ref', 'transactionReference', 'id') ?? '—';

  return {
    id: pickString(record, 'id', 'reference') ?? reference,
    reference,
    title:
      pickString(
        record,
        'destination',
        'destinationName',
        'description',
        'title',
        'label',
        'wallet.name',
        'walletName',
        'beneficiary.accountName',
        'beneficiaryName',
        'narration',
      ) ?? 'Transaction',
    category: pickString(record, 'category.name', 'categoryName', 'category'),
    occurredAt: pickString(record, 'occurredAt', 'createdAt', 'date', 'completedAt', 'updatedAt'),
    status: (pickString(record, 'status', 'state') ?? 'success').toLowerCase(),
    amount: Math.abs(signedAmount),
    direction: toDirection(record, signedAmount, fallbackDirection),
    narration: pickString(record, 'narration', 'note'),
    raw: record,
  };
}

const dateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const timeFormatter = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

const parseDate = (iso?: string) => {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** "Nov 21, 2025 | 12:00PM" */
export function formatEntryDate(iso?: string): string {
  const date = parseDate(iso);
  if (!date) return '—';
  return `${dateFormatter.format(date)} | ${timeFormatter.format(date).replace(' ', '')}`;
}

/** "Dec 23 2026" */
export function formatShortDate(iso?: string): string {
  const date = parseDate(iso);
  return date ? dateFormatter.format(date).replace(',', '') : '—';
}

/** "Nov, 21 2025" (the "Last Modified" format in the design). */
export function formatModifiedDate(iso?: string): string {
  const date = parseDate(iso);
  if (!date) return '—';
  const month = date.toLocaleString('en-US', { month: 'short' });
  return `${month}, ${date.getDate()} ${date.getFullYear()}`;
}
