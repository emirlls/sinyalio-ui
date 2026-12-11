import { api, SINYALIO_API } from '@/shared/api/http';
import type { DashboardPeriod, PlatformDashboard } from './types';

export const platformApi = {
  getDashboard: (period: DashboardPeriod) =>
    api.get<PlatformDashboard>(`${SINYALIO_API}/platform/dashboard`, { params: { period } }),
};
