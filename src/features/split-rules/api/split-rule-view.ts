import { asRecord, pickNumber, pickRecord, pickString, type AnyRecord } from '../../../lib/pick';
import type { SplitDestinationType, SplitMethod } from '../types/split-rule.types';
import { toLinkedRule, type LinkedRule } from './split-rule.normalize';

/**
 * One row of GET /split-rules (verified):
 *   { id, name, priority, status, destinationType,
 *     destination: { type, id, name, label: "JAMES LAWAL (OPAY 3)", color, paused },
 *     method, value, displayValue, plannedAmount, allocatedThisMonth, createdAt, updatedAt }
 */
export interface SplitRuleView {
  id: string;
  name: string;
  priority: number;
  status: 'active' | 'paused' | string;
  method: SplitMethod;
  /** fixed: kobo. percentage: percent. */
  value: number;
  /** "₦120,000.00" as formatted by the API, when sent. */
  displayValue?: string;
  plannedAmount?: number;
  allocatedThisMonth: number;
  destinationType: SplitDestinationType;
  destinationId: string;
  destinationName: string;
  /** "Mrs. Funke Adebayo (GTBank)" */
  destinationLabel: string;
  /** The beneficiary itself is paused, so the rule can't pay out. */
  destinationPaused: boolean;
  createdAt?: string;
  /** For SplitRuleFormModal's "Reconfigure" path. */
  linkedRule: LinkedRule;
  raw: AnyRecord;
}

export function toSplitRuleView(value: unknown): SplitRuleView {
  const record = asRecord(value);
  const destination = pickRecord(record, 'destination');
  const destinationType: SplitDestinationType =
    (pickString(record, 'destinationType') ?? pickString(destination, 'type')) === 'wallet' ? 'wallet' : 'beneficiary';
  const destinationName = pickString(destination, 'name') ?? pickString(record, 'destinationName') ?? '—';
  const linkedRule = toLinkedRule(record) ?? {
    id: pickString(record, 'id') ?? '',
    name: 'Split rule',
    method: 'fixed' as const,
    value: 0,
    status: 'active',
  };

  return {
    id: linkedRule.id,
    name: linkedRule.name,
    priority: linkedRule.priority ?? 10,
    status: linkedRule.status,
    method: linkedRule.method,
    value: linkedRule.value,
    displayValue: pickString(record, 'displayValue'),
    plannedAmount: pickNumber(record, 'plannedAmount'),
    allocatedThisMonth: pickNumber(record, 'allocatedThisMonth') ?? 0,
    destinationType,
    destinationId: pickString(destination, 'id') ?? pickString(record, 'walletId', 'beneficiaryId') ?? '',
    destinationName,
    destinationLabel:
      pickString(destination, 'label') ?? (destinationType === 'wallet' ? `${destinationName} (wallet)` : destinationName),
    destinationPaused: destination?.paused === true,
    createdAt: pickString(record, 'createdAt'),
    linkedRule,
    raw: record,
  };
}
