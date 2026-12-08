import { describe, expect, it } from 'vitest';
import { formatRuleValue, toLinkedRule } from './split-rule.normalize';

describe('toLinkedRule', () => {
  it('returns null without an id', () => {
    expect(toLinkedRule({ name: 'Rent' })).toBeNull();
    expect(toLinkedRule(undefined)).toBeNull();
  });

  it('normalises alternative field names', () => {
    expect(toLinkedRule({ ruleId: 'r1', ruleName: 'Rent', allocationMethod: 'percent', percentage: '20' })).toMatchObject({
      id: 'r1',
      name: 'Rent',
      method: 'percentage',
      value: 20,
      status: 'active',
    });
  });

  it('treats unknown methods as fixed amounts in kobo', () => {
    expect(toLinkedRule({ id: 'r2', method: 'flat', amount: 3_000_000 })).toMatchObject({ method: 'fixed', value: 3_000_000 });
  });
});

describe('formatRuleValue', () => {
  it('formats percentages and fixed kobo amounts', () => {
    expect(formatRuleValue({ method: 'percentage', value: 15 })).toBe('15%');
    expect(formatRuleValue({ method: 'fixed', value: 3_000_000 })).toBe('₦30,000');
  });
});
