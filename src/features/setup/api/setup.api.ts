import { apiClient } from '../../../lib/api-client';
import type { Income, SetupProgress, UpsertIncomeDto, UpsertIncomeResponse } from '../types/setup.types';

export const setupApi = {
  /** null until the user has saved their income. */
  getIncome: () =>
    apiClient.get<Income | { income: Income | null } | null>('/api/v1/setup/income').then((r) => {
      const data = r.data;
      if (data && typeof data === 'object' && 'income' in data) return data.income;
      return (data as Income | null) || null;
    }),

  upsertIncome: (dto: UpsertIncomeDto) =>
    apiClient.put<UpsertIncomeResponse>('/api/v1/setup/income', dto).then((r) => r.data),

  getProgress: () => apiClient.get<SetupProgress>('/api/v1/setup/progress').then((r) => r.data),
};
