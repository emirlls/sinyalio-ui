import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { pageRequest } from '@/shared/api/types';
import { reportsApi } from './api';
import type { MyReport, ReportSave, ReportStatus } from './types';

export const reportKeys = {
  similar: (id: string) => ['reports', 'similar', id] as const,
  all: ['reports'] as const,
  mine: (page: number, status: ReportStatus | null) => ['reports', 'mine', page, status] as const,
  detail: (id: string) => ['reports', 'detail', id] as const,
  attachment: (scope: string, id: string, attachmentId: string) =>
    ['reports', 'attachment', scope, id, attachmentId] as const,
};

export const useMyReports = (page: number, status: ReportStatus | null) =>
  useQuery({
    queryKey: reportKeys.mine(page, status),
    queryFn: () => reportsApi.getMine({ ...pageRequest(page), status: status ?? undefined }),
    placeholderData: keepPreviousData,
  });

export const useMyReport = (id: string) =>
  useQuery({ queryKey: reportKeys.detail(id), queryFn: () => reportsApi.get(id) });

/** Every change returns the report as it now is: it replaces the cached copy, and the lists refetch. */
const useReportMutation = <TVariables>(
  mutationFn: (variables: TVariables) => Promise<MyReport>,
  alsoStale: readonly (readonly string[])[] = [],
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (report) => {
      queryClient.setQueryData(reportKeys.detail(report.id), report);
      void queryClient.invalidateQueries({ queryKey: ['reports', 'mine'] });
      alsoStale.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }));
    },
  });
};

export const useCreateReport = () => useReportMutation((body: ReportSave) => reportsApi.create(body));

export const useUpdateReport = (id: string) =>
  useReportMutation((body: ReportSave) => reportsApi.update(id, body));

/** A submitted report is usually published at once, so the signals are read again too. */
export const useSubmitReport = (id: string) => useReportMutation(() => reportsApi.submit(id), [['signals']]);

export const useWithdrawReport = (id: string) => useReportMutation(() => reportsApi.withdraw(id));

export const useAddAttachment = (id: string) =>
  useReportMutation((file: File) => reportsApi.addAttachment(id, file));

export const useDeleteAttachment = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId: string) => reportsApi.deleteAttachment(id, attachmentId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportKeys.detail(id) }),
  });
};

export const useDeleteReport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportsApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: reportKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: ['reports', 'mine'] });
    },
  });
};

/** Where a report's photos are read from: the owner and moderators each have their own endpoint. */
export interface PhotoSource {
  scope: string;
  load: (reportId: string, attachmentId: string) => Promise<Blob>;
}

export const ownerPhotos: PhotoSource = { scope: 'owner', load: reportsApi.getAttachment };

/** An object URL for a stored photo, revoked when it is no longer shown. */
export const useAttachmentUrl = (id: string, attachmentId: string, source: PhotoSource = ownerPhotos) => {
  const blob = useQuery({
    queryKey: reportKeys.attachment(source.scope, id, attachmentId),
    queryFn: () => source.load(id, attachmentId),
    staleTime: Infinity,
  });
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!blob.data) return;
    const objectUrl = URL.createObjectURL(blob.data);
    // The URL is a browser resource this effect owns: created and revoked together, so StrictMode's second run
    // gets a fresh one instead of a revoked one.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob.data]);
  return { url, isError: blob.isError };
};

export const useSimilarSignals = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: reportKeys.similar(id),
    queryFn: async () => (await reportsApi.getSimilarSignals(id)).items,
    enabled,
  });
