import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { pageRequest } from '@/shared/api/types';
import { participationApi, signalsApi, type SignalListRequest } from './api';
import type { ConfirmSignal, FlagReport, UpdateSignalText } from './types';

export const signalKeys = {
  list: (request: SignalListRequest) => ['signals', 'list', request] as const,
  detail: (id: string) => ['signals', 'detail', id] as const,
  reports: (id: string, page: number) => ['signals', 'reports', id, page] as const,
  mine: (id: string) => ['signals', 'mine', id] as const,
  areaStats: (areaId: string | null) => ['signals', 'area-stats', areaId] as const,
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

/** A moderator's title and summary; the signal is read again everywhere it is shown. */
export const useUpdateSignalText = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateSignalText) => signalsApi.updateText(id, body),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['signals'] }),
  });
};

/** Figures over all of an area's signals; `null` is every city. */
export const useAreaStats = (areaId: string | null) =>
  useQuery({
    queryKey: signalKeys.areaStats(areaId),
    queryFn: () => signalsApi.getAreaStats(areaId),
    placeholderData: keepPreviousData,
  });

export const useSignalReports = (id: string, page: number) =>
  useQuery({
    queryKey: signalKeys.reports(id, page),
    queryFn: () => signalsApi.getReports(id, pageRequest(page)),
    placeholderData: keepPreviousData,
  });

/** The signal's reports are read again, so the report shows as flagged (or, hidden, drops out). */
export const useFlagReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, body }: { reportId: string; body: FlagReport }) =>
      signalsApi.flagReport(reportId, body),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['signals'] }),
  });
};

export const useMyParticipation = (id: string, enabled: boolean) =>
  useQuery({ queryKey: signalKeys.mine(id), queryFn: () => participationApi.getMine(id), enabled });

/** Every change to one's part recounts the signal, so the signal and the lists are read again. */
const useParticipationMutation = <T>(mutationFn: (input: T) => Promise<unknown>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['signals'] }),
  });
};

export const useConfirmSignal = (id: string) =>
  useParticipationMutation((body: ConfirmSignal) => participationApi.confirm(id, body));

export const useRemoveConfirmation = (id: string) =>
  useParticipationMutation(() => participationApi.removeConfirmation(id));

export const useFollowSignal = (id: string) =>
  useParticipationMutation((follow: boolean) =>
    follow ? participationApi.follow(id) : participationApi.unfollow(id),
  );
