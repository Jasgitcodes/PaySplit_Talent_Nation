import { apiClient } from '../../../lib/api-client';
import { unwrapEntity } from '../../../lib/list';
import { toPage, type Page } from '../../../lib/pagination';
import { toSplitRuleView, type SplitRuleView } from './split-rule-view';
import type {
  CreateSplitRuleDto,
  CreateSplitRuleResponse,
  SplitRule,
  SplitRuleListParams,
  SplitRulesSummary,
} from '../types/split-rule.types';

export const splitRulesApi = {
  create: (dto: CreateSplitRuleDto) =>
    apiClient.post<CreateSplitRuleResponse>('/api/v1/split-rules', dto).then((r) => r.data),

  /** "Reconfigure Rule": send `method` and `value` together when changing the allocation. */
  update: ({ id, ...dto }: Partial<CreateSplitRuleDto> & { id: string }) =>
    apiClient
      .patch<unknown>(`/api/v1/split-rules/${id}`, dto)
      .then((r) => unwrapEntity<SplitRule>(r.data, 'rule')),

  /** Body: `{ data, pagination }`, rules in priority order. */
  list: (params: SplitRuleListParams = {}): Promise<Page<SplitRuleView>> =>
    apiClient
      .get<unknown>('/api/v1/split-rules', {
        params: Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')),
      })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'rules');
        return { ...page, items: page.items.map(toSplitRuleView) };
      }),

  summary: () => apiClient.get<SplitRulesSummary>('/api/v1/split-rules/summary').then((r) => r.data),

  remove: (id: string) => apiClient.delete<unknown>(`/api/v1/split-rules/${id}`).then(() => undefined),
};
