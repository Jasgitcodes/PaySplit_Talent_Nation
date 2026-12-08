import { apiClient } from '../../../lib/api-client';
import type { SalaryAccount, SimulateCreditDto } from '../types/salary-account.types';

export const salaryAccountApi = {
  get: () => apiClient.get<SalaryAccount>('/api/v1/salary-account').then((r) => r.data),
  /** Dev/QA only: the backend returns 403 unless PAYMENTS_SIMULATION=true. */
  simulateCredit: (dto: SimulateCreditDto) =>
    apiClient.post<unknown>('/api/v1/salary-account/simulate-credit', dto).then((r) => r.data),
};
