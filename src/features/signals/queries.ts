import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { pageRequest } from '@/shared/api/types';
import { signalsApi, type SignalListRequest } from './api';

export const signalKeys = {
  list: (request: SignalListRequest) => ['signals', 'list', request] as const,
  detail: (id: string) => ['signals', 'detail', id] as const,
  reports: (id: string, page: number) => ['signals', 'reports', id, page] as const,
};

/** Signals for the map or the list; the previous answer stays on screen while the next loads. */
export const useSignals = (request: SignalListRequest, enabled = true) =>
  useQuery({
    queryKey: signalKeys.list(request),
    queryFn: () => signalsApi.getList(request),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    enabled,
  });

export const useSignal = (id: string) =>
  useQuery({ queryKey: signalKeys.detail(id), queryFn: () => signalsApi.get(id) });

export const useSignalReports = (id: string, page: number) =>
  useQuery({
    queryKey: signalKeys.reports(id, page),
    queryFn: () => signalsApi.getReports(id, pageRequest(page)),
    placeholderData: keepPreviousData,
  });
