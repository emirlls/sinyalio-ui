import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PhotoSource } from '@/features/reports/queries';
import { pageRequest } from '@/shared/api/types';
import { moderationApi } from './api';
import type {
  ApproveReport,
  DecisionBody,
  ModerationQueueView,
  ModerationReport,
  ReviseReport,
} from './types';

export interface QueueFilter {
  view: ModerationQueueView;
  cityId: string | null;
  categoryId: string | null;
}

export const moderationKeys = {
  queue: (page: number, filter: QueueFilter) => ['moderation', 'queue', page, filter] as const,
  report: (id: string) => ['moderation', 'report', id] as const,
  candidates: (id: string) => ['moderation', 'candidates', id] as const,
};

export const moderationPhotos: PhotoSource = { scope: 'moderation', load: moderationApi.getAttachment };

export const useModerationQueue = (page: number, filter: QueueFilter) =>
  useQuery({
    queryKey: moderationKeys.queue(page, filter),
    queryFn: () =>
      moderationApi.getQueue({
        ...pageRequest(page),
        view: filter.view,
        cityId: filter.cityId ?? undefined,
        categoryId: filter.categoryId ?? undefined,
      }),
    placeholderData: keepPreviousData,
  });

export const useModerationReport = (id: string) =>
  useQuery({ queryKey: moderationKeys.report(id), queryFn: () => moderationApi.getReport(id) });

/** A decision returns the report as it now is; the queue refetches, and the owner's copies are stale. */
const useDecision = <TVariables>(mutationFn: (variables: TVariables) => Promise<ModerationReport>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (report) => {
      queryClient.setQueryData(moderationKeys.report(report.id), report);
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'queue'] });
      void queryClient.invalidateQueries({ queryKey: ['reports'] });
      void queryClient.invalidateQueries({ queryKey: ['signals'] });
      void queryClient.invalidateQueries({ queryKey: ['moderation', 'candidates'] });
    },
  });
};

export const useApproveReport = (id: string) =>
  useDecision((body: ApproveReport) => moderationApi.approve(id, body));

export const useRejectReport = (id: string) =>
  useDecision((body: DecisionBody) => moderationApi.reject(id, body));

export const useRequestEdit = (id: string) =>
  useDecision((body: DecisionBody) => moderationApi.requestEdit(id, body));

export const useSignalCandidates = (id: string) =>
  useQuery({ queryKey: moderationKeys.candidates(id), queryFn: () => moderationApi.getSignalCandidates(id) });

export const useMoveReport = (id: string) =>
  useDecision((signalId: string | null) => moderationApi.move(id, signalId));

export const useUnpublishReport = (id: string) =>
  useDecision((body: DecisionBody) => moderationApi.unpublish(id, body));

export const useReviseReport = (id: string) =>
  useDecision((body: ReviseReport) => moderationApi.revise(id, body));

/** Lifting probation changes the report page's notice, so the report is read again. */
export const useLiftProbation = (reportId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => moderationApi.liftProbation(userId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: moderationKeys.report(reportId) }),
  });
};
