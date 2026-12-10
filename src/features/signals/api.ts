import { api, SINYALIO_API } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type { BoundsQuery, PublicSignalReport, Signal, SignalStatus, SignalSummary } from './types';

const base = `${SINYALIO_API}/signals`;

export interface SignalListRequest extends PagedRequest, Partial<BoundsQuery> {
  categoryId?: string;
  statuses?: SignalStatus[];
  /** Observed on or after (ISO). */
  from?: string;
}

/** Published signals; open to everyone, signed in or not. */
export const signalsApi = {
  getList: (params: SignalListRequest) => api.get<PagedResult<SignalSummary>>(base, { params }),
  get: (id: string) => api.get<Signal>(`${base}/${id}`),
  getReports: (id: string, params: PagedRequest) =>
    api.get<PagedResult<PublicSignalReport>>(`${base}/${id}/reports`, { params }),
};
