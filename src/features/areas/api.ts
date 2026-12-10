import { api, SINYALIO_API } from '@/shared/api/http';
import type { ListResult } from '@/shared/api/types';
import type { Area, AreaResolution, AreaType } from './types';

export const areasApi = {
  /** Areas whose name contains the text, ignoring case and Turkish letters; names starting with it first. */
  search: (filter: string, type?: AreaType) =>
    api.get<ListResult<Area>>(`${SINYALIO_API}/areas/search`, { params: { filter, type } }),

  /** The areas directly under a parent; the cities without one. */
  getChildren: (parentId?: string) =>
    api.get<ListResult<Area>>(`${SINYALIO_API}/areas`, { params: { parentId } }),

  resolve: (latitude: number, longitude: number) =>
    api.get<AreaResolution>(`${SINYALIO_API}/areas/resolve`, { params: { latitude, longitude } }),
};
