import { api, SINYALIO_API } from '@/shared/api/http';
import type { ListResult, PagedRequest, PagedResult } from '@/shared/api/types';
import type { MyReport, ReportSave, ReportStatus, SimilarSignal } from './types';

const base = `${SINYALIO_API}/reports`;

export interface MyReportListRequest extends PagedRequest {
  status?: ReportStatus;
}

/** The signed-in user's own reports; another user's report answers 404. */
export const reportsApi = {
  getMine: (params: MyReportListRequest) => api.get<PagedResult<MyReport>>(`${base}/my`, { params }),
  get: (id: string) => api.get<MyReport>(`${base}/${id}`),
  /** Published signals that look like the report (spec §5.2: "Bu sorun zaten bildirildi mi?"). */
  getSimilarSignals: (id: string) => api.get<ListResult<SimilarSignal>>(`${base}/${id}/similar-signals`),
  create: (body: ReportSave) => api.post<MyReport>(base, body),
  update: (id: string, body: ReportSave) => api.put<MyReport>(`${base}/${id}`, body),
  /** Deletes a draft; a submitted report is refused and can only be withdrawn. */
  delete: (id: string) => api.delete(`${base}/${id}`),
  submit: (id: string) => api.post<MyReport>(`${base}/${id}/submit`),
  withdraw: (id: string) => api.post<MyReport>(`${base}/${id}/withdraw`),

  /** The API keeps the photo without its metadata (location, camera); only JPEG, PNG and WebP are accepted. */
  addAttachment: (id: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.upload<MyReport>(`${base}/${id}/attachments`, form);
  },
  deleteAttachment: (id: string, attachmentId: string) =>
    api.delete(`${base}/${id}/attachments/${attachmentId}`),
  /** Photos need the bearer token, so they come as blobs rather than plain image URLs. */
  getAttachment: (id: string, attachmentId: string) =>
    api.download(`${base}/${id}/attachments/${attachmentId}`),
};
