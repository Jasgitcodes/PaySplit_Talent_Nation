import { apiClient } from '../../../lib/api-client';
import { toList } from '../../../lib/list';
import type { Bank, Category } from '../types/reference.types';

export const referenceApi = {
  getCategories: () =>
    apiClient.get<Category[]>('/api/v1/categories').then((r) => toList<Category>(r.data, 'categories')),

  getBanks: () => apiClient.get<Bank[]>('/api/v1/banks').then((r) => toList<Bank>(r.data, 'banks')),
};
