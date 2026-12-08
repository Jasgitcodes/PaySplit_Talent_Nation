import { apiClient } from '../../../lib/api-client';
import type { CashFlow, CashFlowParams, DashboardSummary } from '../types/dashboard.types';

export const dashboardApi = {
  getSummary: () => apiClient.get<DashboardSummary>('/api/v1/dashboard/summary').then((r) => r.data),

  getCashFlow: (params: CashFlowParams = {}) =>
    apiClient.get<CashFlow>('/api/v1/dashboard/cash-flow', { params }).then((r) => r.data),
};
