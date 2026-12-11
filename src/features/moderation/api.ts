import { api, SINYALIO_API } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type { ListResult } from '@/shared/api/types';
import type {
  ApproveReport,
  DecisionBody,
  ModerationQueueItem,
  ModerationQueueView,
  ModerationReport,
  ReviseReport,
  SignalCandidate,
} from './types';

const base = `${SINYALIO_API}/moderation`;

export interface ModerationQueueRequest extends PagedRequest {
  view: ModerationQueueView;
  cityId?: string;
  categoryId?: string;
}

export const moderationApi = {
  /** One view of the queue: held and flagged reports, recently auto-published ones, or decided ones. */
  getQueue: (params: ModerationQueueRequest) =>
    api.get<PagedResult<ModerationQueueItem>>(`${base}/queue`, { params }),
  getReport: (id: string) => api.get<ModerationReport>(`${base}/reports/${id}`),
  getAttachment: (id: string, attachmentId: string) =>
    api.download(`${base}/reports/${id}/attachments/${attachmentId}`),
  approve: (id: string, body: ApproveReport) =>
    api.post<ModerationReport>(`${base}/reports/${id}/approve`, body),
  reject: (id: string, body: DecisionBody) =>
    api.post<ModerationReport>(`${base}/reports/${id}/reject`, body),
  /** Published signals of the report's category near its exact place, nearest first. */
  getSignalCandidates: (id: string) =>
    api.get<ListResult<SignalCandidate>>(`${base}/reports/${id}/signal-candidates`),
  /** Moves a published report to another signal, or to a new one (null). */
  move: (id: string, signalId: string | null) =>
    api.post<ModerationReport>(`${base}/reports/${id}/move`, { signalId }),
  unpublish: (id: string, body: DecisionBody) =>
    api.post<ModerationReport>(`${base}/reports/${id}/unpublish`, body),
  /** A new decision on the report, whatever was decided before. */
  revise: (id: string, body: ReviseReport) =>
    api.post<ModerationReport>(`${base}/reports/${id}/revise`, body),
  /** The person's reports are published on submission again. */
  liftProbation: (userId: string) => api.post<void>(`${base}/people/${userId}/lift-probation`),
  /** Hands the report back to its owner as a draft. */
  requestEdit: (id: string, body: DecisionBody) =>
    api.post<ModerationReport>(`${base}/reports/${id}/request-edit`, body),
};
