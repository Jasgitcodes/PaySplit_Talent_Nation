/**
 * Most response bodies are undocumented in the API spec. These read the first usable value
 * from a list of candidate keys, so one normaliser per entity absorbs naming differences
 * (`balance` vs `availableBalance`, `{ category: { name } }` vs `categoryName`, ...).
 * Keys may be dotted paths: 'category.name'.
 */
export type AnyRecord = Record<string, unknown>;

export const asRecord = (value: unknown): AnyRecord =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as AnyRecord) : {};

function readPath(source: AnyRecord, path: string): unknown {
  let current: unknown = source;
  for (const part of path.split('.')) {
    if (!current || typeof current !== 'object') return undefined;
    current = (current as AnyRecord)[part];
  }
  return current;
}

export function pickValue(source: unknown, ...keys: string[]): unknown {
  const record = asRecord(source);
  for (const key of keys) {
    const value = readPath(record, key);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

export function pickString(source: unknown, ...keys: string[]): string | undefined {
  const value = pickValue(source, ...keys);
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  return undefined;
}

/** Numbers sent as strings ("150000000") are accepted too. */
export function pickNumber(source: unknown, ...keys: string[]): number | undefined {
  for (const key of keys) {
    const value = pickValue(source, key);
    const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
    if (typeof n === 'number' && Number.isFinite(n)) return n;
  }
  return undefined;
}

export function pickRecord(source: unknown, ...keys: string[]): AnyRecord | undefined {
  const value = pickValue(source, ...keys);
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as AnyRecord) : undefined;
}
