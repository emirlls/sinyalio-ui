import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { platformApi } from './api';
import type { DashboardPeriod } from './types';

export const usePlatformDashboard = (period: DashboardPeriod) =>
  useQuery({
    queryKey: ['platform', 'dashboard', period],
    queryFn: () => platformApi.getDashboard(period),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
