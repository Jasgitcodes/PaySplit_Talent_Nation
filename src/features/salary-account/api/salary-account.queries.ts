import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { salaryAccountApi } from './salary-account.api';

export const salaryAccountKeys = {
  all: ['salary-account'] as const,
};

export function useSalaryAccountQuery(enabled = true) {
  return useQuery({ queryKey: salaryAccountKeys.all, queryFn: salaryAccountApi.get, enabled });
}

/** A credit touches the balance, wallets, transactions, split runs and notifications, so refresh everything. */
export function useSimulateCreditMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: salaryAccountApi.simulateCredit,
    meta: { successMessage: 'Salary credit simulated. Your splits will run shortly.' },
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

/** Shown in `vite dev`, or in a build made with VITE_ENABLE_SALARY_SIMULATION=true. */
export const isSalarySimulationEnabled =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_SALARY_SIMULATION === 'true';
