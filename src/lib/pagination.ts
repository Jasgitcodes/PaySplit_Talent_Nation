import { toList } from './list';
import { asRecord, pickNumber, pickRecord } from './pick';

/** A page of a list endpoint that takes `page` and `limit`. */
export interface Page<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * List bodies are undocumented: accept a bare array, `{ data, meta }`, `{ items, pagination }`
 * or the counters at the top level. Missing counters fall back to what the request asked for.
 */
export function toPage<T>(
  payload: unknown,
  request: { page?: number; limit?: number },
  ...listKeys: string[]
): Page<T> {
  const items = toList<T>(payload, ...listKeys);
  const root = asRecord(payload);
  const meta = pickRecord(root, 'meta', 'pagination', 'pageInfo') ?? root;

  const page = pickNumber(meta, 'page', 'currentPage') ?? request.page ?? 1;
  const limit = pickNumber(meta, 'limit', 'perPage', 'pageSize') ?? request.limit ?? (items.length || 10);
  const total = pickNumber(meta, 'total', 'totalItems', 'count', 'totalCount') ?? items.length;
  const totalPages = pickNumber(meta, 'totalPages', 'pages', 'pageCount') ?? Math.max(1, Math.ceil(total / limit));

  return { items, page, limit, total, totalPages };
}
