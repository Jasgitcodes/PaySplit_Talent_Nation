import { asRecord, pickNumber, pickRecord, pickString } from '../../../lib/pick';
import type { TransactionKind, TransactionView } from '../types/transaction.types';

const SALARY = /salary|credit|pay.?in|inflow|deposit|incoming/i;
const BENEFICIARY = /beneficiar|transfer|payout|external/i;
const WALLET = /wallet|alloc|move|internal/i;

function toKind(...hints: Array<string | undefined>): TransactionKind {
  const text = hints.filter(Boolean).join(' ');
  // Beneficiary first: "beneficiary_transfer" also contains "transfer".
  if (BENEFICIARY.test(text) && !/wallet/i.test(text)) return 'beneficiary';
  if (WALLET.test(text)) return 'wallet';
  if (SALARY.test(text)) return 'salary';
  return 'other';
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One list item or the GET /transactions/:id body (which may wrap it as `{ transaction }`). */
export function toTransactionView(value: unknown): TransactionView {
  const outer = asRecord(value);
  const record = pickRecord(outer, 'transaction') ?? outer;

  const type = pickString(record, 'type', 'transactionType', 'kind');
  const destinationType = pickString(record, 'destinationType', 'destination.type', 'destinationKind');
  const kind = toKind(type, destinationType, pickString(record, 'category.slug'));

  // `signedAmount` is negative for money leaving the salary account.
  const signed = pickNumber(record, 'signedAmount');
  const amount = Math.abs(pickNumber(record, 'amount', 'amountKobo', 'value') ?? signed ?? 0);
  const directionHint = pickString(record, 'direction', 'flow');
  const direction: 'in' | 'out' =
    directionHint === 'in' || directionHint === 'out'
      ? directionHint
      : signed !== undefined
        ? signed < 0
          ? 'out'
          : 'in'
        : kind === 'salary'
          ? 'in'
          : 'out';

  const destinationName = pickString(
    record,
    'destination.name',
    'destinationName',
    'destination',
    'wallet.name',
    'walletName',
    'beneficiary.accountName',
    'beneficiary.name',
    'beneficiaryName',
  );
  const sourceName = pickString(record, 'source.name', 'sourceName', 'senderName', 'source');

  const title =
    pickString(record, 'description', 'title', 'label') ??
    (kind === 'salary' && sourceName ? `Transfer from ${sourceName}` : undefined) ??
    (kind === 'wallet' && destinationName ? `${destinationName} Wallet` : undefined) ??
    (kind === 'beneficiary' && destinationName ? `Transfer to ${destinationName}` : undefined) ??
    destinationName ??
    'Transaction';

  const reference = pickString(record, 'reference', 'ref', 'transactionReference', 'id') ?? '—';

  return {
    id: pickString(record, 'id', 'reference') ?? reference,
    reference,
    kind,
    type,
    title,
    destinationName: destinationName ?? (kind === 'salary' ? 'Salary account' : undefined),
    destinationType:
      (destinationType && capitalize(destinationType.replace(/_/g, ' '))) ??
      (kind === 'wallet' ? 'Wallet' : kind === 'beneficiary' ? 'Beneficiary' : kind === 'salary' ? 'Salary account' : undefined),
    category: pickString(record, 'category.name', 'categoryName', 'category') ?? (kind === 'salary' ? 'Salary' : undefined),
    occurredAt: pickString(record, 'occurredAt', 'createdAt', 'date', 'completedAt', 'updatedAt'),
    status: (pickString(record, 'status', 'state') ?? 'pending').toLowerCase(),
    amount,
    direction,
    fee: pickNumber(record, 'fee', 'fees', 'feeAmount'),
    narration: pickString(record, 'narration', 'note', 'memo'),
    providerReference: pickString(record, 'providerReference', 'provider.reference', 'sessionId', 'settlementReference'),
    failureReason: pickString(record, 'failureReason', 'reason', 'error', 'statusReason'),
    raw: record,
  };
}
