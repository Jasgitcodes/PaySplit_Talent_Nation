import { asRecord, pickNumber, pickRecord, pickString, pickValue, type AnyRecord } from '../../../lib/pick';
import { toLinkedRule, type LinkedRule } from '../../split-rules/api/split-rule.normalize';

/** What the beneficiary table and detail page render. Amounts in kobo. */
export interface BeneficiaryView {
  id: string;
  accountName: string;
  bankName?: string;
  bankCode?: string;
  /** As sent by the API (it may already be masked). */
  accountNumber?: string;
  maskedAccountNumber: string;
  categoryId?: string;
  categoryName?: string;
  narration?: string;
  status: 'active' | 'paused' | string;
  nextSplitAt?: string;
  createdAt?: string;
  totalAllocated?: number;
  linkedRule: LinkedRule | null;
  raw: AnyRecord;
}

/** "1029384756" → "*****4756" */
export function maskAccountNumber(accountNumber?: string): string {
  if (!accountNumber) return '—';
  if (/[*•x]/i.test(accountNumber)) return accountNumber;
  return `*****${accountNumber.slice(-4)}`;
}

export function toBeneficiaryView(value: unknown): BeneficiaryView {
  const record = asRecord(value);
  const category = pickRecord(record, 'category');
  const accountNumber = pickString(record, 'accountNumber');
  return {
    id: pickString(record, 'id') ?? '',
    accountName: pickString(record, 'accountName', 'name', 'recipientName') ?? 'Beneficiary',
    bankName: pickString(record, 'bankName', 'bank.name'),
    bankCode: pickString(record, 'bankCode', 'bank.code'),
    accountNumber,
    maskedAccountNumber: pickString(record, 'maskedAccountNumber', 'accountNumberMasked') ?? maskAccountNumber(accountNumber),
    categoryId: pickString(record, 'categoryId') ?? pickString(category, 'id'),
    categoryName: pickString(category, 'name') ?? pickString(record, 'categoryName', 'category'),
    narration: pickString(record, 'narration'),
    status: pickString(record, 'status') ?? 'active',
    nextSplitAt: pickString(record, 'nextSplitAt', 'nextSplit', 'nextSplitDate', 'nextRunAt'),
    createdAt: pickString(record, 'createdAt'),
    totalAllocated: pickNumber(record, 'totalAllocated', 'totals.allocated', 'allocated'),
    linkedRule: toLinkedRule(pickValue(record, 'linkedRule', 'rule', 'splitRule')),
    raw: record,
  };
}

/** GET /beneficiaries/:id may return the beneficiary bare or as `{ beneficiary, linkedRule, ... }`. */
export function toBeneficiaryDetail(payload: unknown): BeneficiaryView {
  const root = asRecord(payload);
  const nested = pickRecord(root, 'beneficiary');
  if (!nested) return toBeneficiaryView(root);
  return toBeneficiaryView({ ...root, ...nested, linkedRule: root.linkedRule ?? root.rule ?? nested.linkedRule });
}
