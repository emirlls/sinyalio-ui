import { api, SINYALIO_API } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type { ApproveReport, DecisionBody, ModerationQueueItem, ModerationReport } from './types';

const base = `${SINYALIO_API}/moderation`;

export interface ModerationQueueRequest extends PagedRequest {
  cityId?: string;
  categoryId?: string;
}

export const moderationApi = {
  /** Submitted reports waiting for a decision, longest waiting first. */
  getQueue: (params: ModerationQueueRequest) =>
    api.get<PagedResult<ModerationQueueItem>>(`${base}/queue`, { params }),
  getReport: (id: string) => api.get<ModerationReport>(`${base}/reports/${id}`),
  getAttachment: (id: string, attachmentId: string) =>
    api.download(`${base}/reports/${id}/attachments/${attachmentId}`),
  approve: (id: string, body: ApproveReport) =>
    api.post<ModerationReport>(`${base}/reports/${id}/approve`, body),
  reject: (id: string, body: DecisionBody) =>
    api.post<ModerationReport>(`${base}/reports/${id}/reject`, body),
  /** Hands the report back to its owner as a draft. */
  requestEdit: (id: string, body: DecisionBody) =>
    api.post<ModerationReport>(`${base}/reports/${id}/request-edit`, body),
};
