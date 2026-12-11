import { api, SINYALIO_API } from '@/shared/api/http';
import type { ListResult } from '@/shared/api/types';
import type { Category, CategoryAdmin, CreateCategory, UpdateCategory } from './types';

export const categoriesApi = {
  /** Active categories, in display order. */
  getList: () => api.get<ListResult<Category>>(`${SINYALIO_API}/categories`),
};

const adminBase = `${SINYALIO_API}/category-admin`;

export const categoryAdminApi = {
  /** Every category, hidden ones too, in display order. */
  getList: () => api.get<ListResult<CategoryAdmin>>(adminBase),
  create: (body: CreateCategory) => api.post<CategoryAdmin>(adminBase, body),
  update: (id: string, body: UpdateCategory) => api.put<CategoryAdmin>(`${adminBase}/${id}`, body),
  setActive: (id: string, isActive: boolean) =>
    api.put<CategoryAdmin>(`${adminBase}/${id}/active`, { isActive }),
};
