import { api, SINYALIO_API } from '@/shared/api/http';
import { pageRequest, type PagedResult } from '@/shared/api/types';
import type { DashboardPeriod, PlatformDashboard, PlatformUser, PlatformUserReport } from './types';

export const platformApi = {
  getDashboard: (period: DashboardPeriod) =>
    api.get<PlatformDashboard>(`${SINYALIO_API}/platform/dashboard`, { params: { period } }),
  getUsers: (page: number, filter: string) =>
    api.get<PagedResult<PlatformUser>>(`${SINYALIO_API}/platform/users`, {
      params: { ...pageRequest(page), filter: filter || undefined },
    }),
  getUser: (id: string) => api.get<PlatformUser>(`${SINYALIO_API}/platform/users/${id}`),
  getUserReports: (id: string, page: number) =>
    api.get<PagedResult<PlatformUserReport>>(`${SINYALIO_API}/platform/users/${id}/reports`, {
      params: pageRequest(page),
    }),
};
