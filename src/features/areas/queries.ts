import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { areasApi } from './api';
import { AREA_SEARCH_MIN_LENGTH } from './types';

/** Boundaries change only when the seed is refreshed. */
const AREA_STALE_TIME = 60 * 60_000;

export const areaKeys = {
  children: (parentId: string | null) => ['areas', 'children', parentId] as const,
  search: (filter: string) => ['areas', 'search', filter] as const,
};

/** The areas under `parentId` (the cities when null); disabled with `enabled: false` until a parent is chosen. */
export const useAreaChildren = (parentId: string | null, enabled = true) =>
  useQuery({
    queryKey: areaKeys.children(parentId),
    queryFn: async () => (await areasApi.getChildren(parentId ?? undefined)).items,
    enabled,
    staleTime: AREA_STALE_TIME,
  });

export const useCities = () => useAreaChildren(null);

export const useAreaSearch = (filter: string) => {
  const text = filter.trim();
  return useQuery({
    queryKey: areaKeys.search(text),
    queryFn: async () => (await areasApi.search(text)).items,
    enabled: text.length >= AREA_SEARCH_MIN_LENGTH,
    staleTime: AREA_STALE_TIME,
    placeholderData: keepPreviousData,
  });
};
