import type { SignalSummary } from '@/features/signals/types';
import { api, SINYALIO_API } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type { DeleteMyAccount, MyOverview, MyProfile, UpdateMyProfile } from './types';

const base = `${SINYALIO_API}/me`;

export const meApi = {
  getOverview: () => api.get<MyOverview>(`${base}/overview`),
  getFollowedSignals: (params: PagedRequest) =>
    api.get<PagedResult<SignalSummary>>(`${base}/followed-signals`, { params }),
  getConfirmedSignals: (params: PagedRequest) =>
    api.get<PagedResult<SignalSummary>>(`${base}/confirmed-signals`, { params }),
  /** Everything the platform holds about the person, as stored. */
  getDataExport: () => api.get<unknown>(`${base}/data-export`),
  /** Cannot be undone; needs the current password. */
  deleteAccount: (body: DeleteMyAccount) => api.post<void>(`${base}/delete-account`, body),
  getProfile: () => api.get<MyProfile>(`${base}/profile`),
  updateProfile: (body: UpdateMyProfile) => api.put<MyProfile>(`${base}/profile`, body),
};
