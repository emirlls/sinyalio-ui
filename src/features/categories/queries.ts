import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { categoriesApi, categoryAdminApi } from './api';
import { groupCategories } from './model/groupCategories';

export const categoryKeys = {
  list: (language: string) => ['categories', language] as const,
  admin: ['categories', 'admin'] as const,
};

/** The category tree; names come translated, so the cache is kept per language. */
export const useCategories = () => {
  const { i18n } = useTranslation();
  return useQuery({
    queryKey: categoryKeys.list(i18n.language),
    queryFn: async () => groupCategories((await categoriesApi.getList()).items),
    staleTime: 30 * 60_000,
  });
};

export const useAdminCategories = () =>
  useQuery({ queryKey: categoryKeys.admin, queryFn: async () => (await categoryAdminApi.getList()).items });

/** Any change reloads every category list: reporting, filters, matching and this one. */
export const useCategoryMutation = <T>(mutationFn: (input: T) => Promise<unknown>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['categories'] }),
  });
};
