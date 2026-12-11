import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, SINYALIO_API } from '@/shared/api/http';
import type { ListResult } from '@/shared/api/types';

/** How far and how recently a signal may be to match a report, as it applies now. */
export interface CategoryMatching {
  id: string;
  parentId: string | null;
  slug: string;
  displayName: string;
  radiusMeters: number;
  windowDays: number;
  hasOverride: boolean;
}

/** Empty values go back to the platform default. */
export interface UpdateCategoryMatching {
  radiusMeters: number | null;
  windowDays: number | null;
}

export const MATCH_RADIUS_RANGE = { min: 25, max: 5000 } as const;
export const MATCH_WINDOW_RANGE = { min: 1, max: 90 } as const;

const base = `${SINYALIO_API}/category-matching`;

export const categoryMatchingApi = {
  getList: () => api.get<ListResult<CategoryMatching>>(base),
  update: (id: string, body: UpdateCategoryMatching) => api.put<CategoryMatching>(`${base}/${id}`, body),
};

const matchingKey = ['categories', 'matching'] as const;

export const useCategoryMatching = () =>
  useQuery({ queryKey: matchingKey, queryFn: async () => (await categoryMatchingApi.getList()).items });

export const useUpdateCategoryMatching = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateCategoryMatching) => categoryMatchingApi.update(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: matchingKey }),
  });
};
