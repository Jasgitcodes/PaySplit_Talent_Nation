import { asRecord, pickNumber, pickString } from '../../../lib/pick';
import { formatKoboShort } from '../../../lib/money';
import type { SplitMethod } from '../types/split-rule.types';

/** A split rule as embedded in wallet / beneficiary details ("Linked Rule"). */
export interface LinkedRule {
  id: string;
  name: string;
  priority?: number;
  method: SplitMethod;
  /** fixed: kobo. percentage: percent. */
  value: number;
  status: 'active' | 'paused' | string;
  updatedAt?: string;
}

/** Returns null when there is no rule (or no usable id). */
export function toLinkedRule(value: unknown): LinkedRule | null {
  const record = asRecord(value);
  const id = pickString(record, 'id', 'ruleId');
  if (!id) return null;
  const method = pickString(record, 'method', 'allocationMethod', 'type');
  return {
    id,
    name: pickString(record, 'name', 'ruleName') ?? 'Split rule',
    priority: pickNumber(record, 'priority'),
    method: method === 'percentage' || method === 'percent' ? 'percentage' : 'fixed',
    value: pickNumber(record, 'value', 'amount', 'percentage') ?? 0,
    status: pickString(record, 'status') ?? 'active',
    updatedAt: pickString(record, 'updatedAt', 'lastModified', 'modifiedAt', 'createdAt'),
  };
}

/** "20%" or "₦30,000" */
export const formatRuleValue = (rule: Pick<LinkedRule, 'method' | 'value'>): string =>
  rule.method === 'percentage' ? `${rule.value}%` : formatKoboShort(rule.value);
