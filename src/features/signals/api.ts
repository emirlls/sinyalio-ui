import { api, SINYALIO_API } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type {
  BoundsQuery,
  ConfirmSignal,
  FlagReport,
  MySignalParticipation,
  PublicSignalReport,
  Signal,
  SignalStatus,
  SignalSummary,
  SignalAreaStats,
  UpdateSignalText,
} from './types';

const base = `${SINYALIO_API}/signals`;

export interface SignalListRequest extends PagedRequest, Partial<BoundsQuery> {
  /** Only this area and the areas inside it. */
  areaId?: string;
  categoryId?: string;
  statuses?: SignalStatus[];
  /** Observed on or after (ISO). */
  from?: string;
}

/** Published signals; open to everyone, signed in or not. */
export const signalsApi = {
  getList: (params: SignalListRequest) => api.get<PagedResult<SignalSummary>>(base, { params }),
  get: (id: string) => api.get<Signal>(`${base}/${id}`),
  getAreaStats: (areaId: string | null) =>
    api.get<SignalAreaStats>(`${base}/area-stats`, { params: areaId ? { areaId } : {} }),
  updateText: (id: string, body: UpdateSignalText) => api.put<Signal>(`${base}/${id}/text`, body),
  getReports: (id: string, params: PagedRequest) =>
    api.get<PagedResult<PublicSignalReport>>(`${base}/${id}/reports`, { params }),
  /** Flags a published report for a moderator; once per person. */
  flagReport: (reportId: string, body: FlagReport) =>
    api.post<void>(`${base}/reports/${reportId}/flag`, body),
};

/** The signed-in person's own part in a signal: their answer and whether they follow it. */
export const participationApi = {
  getMine: (id: string) => api.get<MySignalParticipation>(`${base}/${id}/me`),
  confirm: (id: string, body: ConfirmSignal) =>
    api.post<MySignalParticipation>(`${base}/${id}/confirmations`, body),
  removeConfirmation: (id: string) => api.delete<void>(`${base}/${id}/confirmations/me`),
  follow: (id: string) => api.post<void>(`${base}/${id}/follow`),
  unfollow: (id: string) => api.delete<void>(`${base}/${id}/follow`),
};
