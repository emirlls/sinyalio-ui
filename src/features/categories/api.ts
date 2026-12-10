import { api, SINYALIO_API } from '@/shared/api/http';
import type { ListResult } from '@/shared/api/types';
import type { Category } from './types';

export const categoriesApi = {
  /** Active categories, in display order. */
  getList: () => api.get<ListResult<Category>>(`${SINYALIO_API}/categories`),
};
