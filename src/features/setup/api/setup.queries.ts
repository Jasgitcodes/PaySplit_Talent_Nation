import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { setupApi } from './setup.api';
import { authKeys } from '../../auth/api/auth.queries';
import type { SetupProgress, SetupStepId } from '../types/setup.types';

export const setupKeys = {
  all: ['setup'] as const,
  income: () => [...setupKeys.all, 'income'] as const,
  progress: () => [...setupKeys.all, 'progress'] as const,
};

/** Dashboard queries are not built yet; the key is shared so setup changes refresh it once they are. */
export const dashboardKeys = { all: ['dashboard'] as const };

/**
 * Creating income, wallets, beneficiaries or rules moves the user through onboarding:
 * refresh the setup checklist, the user's onboarding status and the dashboard.
 */
export function invalidateOnboarding(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: setupKeys.progress() }),
    queryClient.invalidateQueries({ queryKey: authKeys.me() }),
    queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
  ]);
}

export function useIncomeQuery() {
  return useQuery({ queryKey: setupKeys.income(), queryFn: setupApi.getIncome });
}

export function useSetupProgressQuery() {
  return useQuery({ queryKey: setupKeys.progress(), queryFn: setupApi.getProgress });
}

export function useUpsertIncomeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setupApi.upsertIncome,
    meta: { successMessage: 'Income details saved' },
    onSuccess: ({ income }) => {
      queryClient.setQueryData(setupKeys.income(), income);
      return Promise.all([
        invalidateOnboarding(queryClient),
        // The split-rule summary uses the salary as its baseline.
        queryClient.invalidateQueries({ queryKey: ['split-rules'] }),
      ]);
    },
  });
}

const STEP_MATCHERS: Record<SetupStepId, RegExp> = {
  income: /income|salary/i,
  wallet: /wallet/i,
  beneficiary: /beneficiar|recipient/i,
  rule: /rule|split/i,
};

const isDone = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value;
  if (value && typeof value === 'object') {
    const v = value as Record<string, unknown>;
    return Boolean(v.completed ?? v.done ?? v.isCompleted ?? v.complete ?? v.status === 'completed');
  }
  return false;
};

/**
 * Reads which setup steps are done from `setupChecklist`. Its shape is undocumented, so this
 * accepts either `{ income: true, ... }` / `{ income: { completed } }` or
 * `[{ key: 'income', completed: true }, ...]`. Unknown shapes mean "nothing done yet".
 */
export function getCompletedSetupSteps(progress: SetupProgress | undefined): Set<SetupStepId> {
  const done = new Set<SetupStepId>();
  const checklist = progress?.setupChecklist;
  if (!checklist || typeof checklist !== 'object') return done;

  const entries: Array<[string, unknown]> = Array.isArray(checklist)
    ? checklist.map((item) => {
        const record = (item ?? {}) as Record<string, unknown>;
        return [String(record.key ?? record.id ?? record.step ?? record.name ?? ''), item];
      })
    : Object.entries(checklist);

  for (const [key, value] of entries) {
    const step = (Object.keys(STEP_MATCHERS) as SetupStepId[]).find((id) => STEP_MATCHERS[id].test(key));
    if (step && isDone(value)) done.add(step);
  }
  return done;
}
