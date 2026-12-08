import { describe, expect, it } from 'vitest';
import { asRecord, pickNumber, pickString, pickValue } from './pick';

describe('pick helpers', () => {
  const body = { balance: '150000000', category: { name: 'Savings' }, empty: '', nothing: null };

  it('returns the first usable key, skipping empty and null values', () => {
    expect(pickValue(body, 'empty', 'nothing', 'balance')).toBe('150000000');
  });

  it('follows dotted paths', () => {
    expect(pickString(body, 'categoryName', 'category.name')).toBe('Savings');
  });

  it('accepts numeric strings as numbers', () => {
    expect(pickNumber(body, 'availableBalance', 'balance')).toBe(150_000_000);
  });

  it('is safe on non-objects', () => {
    expect(asRecord(null)).toEqual({});
    expect(asRecord([1, 2])).toEqual({});
    expect(pickString(undefined, 'a')).toBeUndefined();
  });
});
