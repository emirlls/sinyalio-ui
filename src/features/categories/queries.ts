import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { categoriesApi } from './api';
import { groupCategories } from './model/groupCategories';

export const categoryKeys = {
  list: (language: string) => ['categories', language] as const,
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
