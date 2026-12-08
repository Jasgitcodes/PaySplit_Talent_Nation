import { useQuery } from '@tanstack/react-query';
import { referenceApi } from './reference.api';

export const referenceKeys = {
  categories: () => ['reference', 'categories'] as const,
  banks: () => ['reference', 'banks'] as const,
};

/** Categories for wallets, beneficiaries and rules. Static, so cached for the session. */
export function useCategoriesQuery() {
  return useQuery({
    queryKey: referenceKeys.categories(),
    queryFn: referenceApi.getCategories,
    staleTime: Infinity,
  });
}

/** Nigerian banks for the "Bank Name" dropdown (the backend caches them for 24h). */
export function useBanksQuery() {
  return useQuery({
    queryKey: referenceKeys.banks(),
    queryFn: referenceApi.getBanks,
    staleTime: 24 * 60 * 60 * 1000,
  });
}
