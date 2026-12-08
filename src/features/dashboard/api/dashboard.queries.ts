import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { dashboardApi } from './dashboard.api';
import { dashboardKeys as baseDashboardKeys } from '../../setup/api/setup.queries';
import type { CashFlowParams } from '../types/dashboard.types';

/** Extends the shared root key, so `invalidateOnboarding` also refreshes these. */
export const dashboardKeys = {
  ...baseDashboardKeys,
  summary: () => [...baseDashboardKeys.all, 'summary'] as const,
  cashFlow: (params: CashFlowParams) => [...baseDashboardKeys.all, 'cash-flow', params] as const,
};

export function useDashboardSummaryQuery() {
  return useQuery({ queryKey: dashboardKeys.summary(), queryFn: dashboardApi.getSummary });
}

export function useCashFlowQuery(params: CashFlowParams) {
  return useQuery({
    queryKey: dashboardKeys.cashFlow(params),
    queryFn: () => dashboardApi.getCashFlow(params),
    placeholderData: keepPreviousData,
  });
}
