/**
 * The spec does not document list response bodies (plain array vs. paginated envelope),
 * so list endpoints go through this one normaliser instead of guessing in every caller.
 */
const ENVELOPE_KEYS = ['data', 'items', 'results'] as const;

export function toList<T>(payload: unknown, ...extraKeys: string[]): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    for (const key of [...ENVELOPE_KEYS, ...extraKeys]) {
      if (Array.isArray(record[key])) return record[key] as T[];
    }
  }
  return [];
}

/** Create endpoints are documented only as "The wallet" etc.: accept `{ wallet: {...} }` or the bare entity. */
export function unwrapEntity<T>(payload: unknown, key: string): T {
  if (payload && typeof payload === 'object') {
    const nested = (payload as Record<string, unknown>)[key];
    if (nested && typeof nested === 'object') return nested as T;
  }
  return payload as T;
}
