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

export const usePlatformUsers = (page: number, filter: string) =>
  useQuery({
    queryKey: ['platform', 'users', page, filter],
    queryFn: () => platformApi.getUsers(page, filter),
    placeholderData: keepPreviousData,
  });

export const usePlatformUser = (id: string) =>
  useQuery({ queryKey: ['platform', 'users', id], queryFn: () => platformApi.getUser(id) });

export const usePlatformUserReports = (id: string, page: number) =>
  useQuery({
    queryKey: ['platform', 'users', id, 'reports', page],
    queryFn: () => platformApi.getUserReports(id, page),
    placeholderData: keepPreviousData,
  });
