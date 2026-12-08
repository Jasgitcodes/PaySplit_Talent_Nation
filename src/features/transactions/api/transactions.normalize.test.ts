import { describe, expect, it } from 'vitest';
import { toTransactionView } from './transactions.normalize';

describe('toTransactionView', () => {
  it('detects a salary credit as money in', () => {
    const tx = toTransactionView({ id: 't1', type: 'salary_credit', amount: 85_000_000, sourceName: 'Acme Ltd' });
    expect(tx.kind).toBe('salary');
    expect(tx.direction).toBe('in');
    expect(tx.amount).toBe(85_000_000);
  });

  it('uses the sign of signedAmount for direction and keeps amount positive', () => {
    const tx = toTransactionView({ id: 't2', type: 'wallet_allocation', signedAmount: -5_000_000 });
    expect(tx.kind).toBe('wallet');
    expect(tx.direction).toBe('out');
    expect(tx.amount).toBe(5_000_000);
  });

  it('classifies beneficiary transfers before generic transfers', () => {
    expect(toTransactionView({ id: 't3', type: 'beneficiary_transfer', amount: 100 }).kind).toBe('beneficiary');
  });

  it('unwraps the { transaction } detail body', () => {
    expect(toTransactionView({ transaction: { id: 't4', type: 'salary', amount: 1 } }).kind).toBe('salary');
  });
});
