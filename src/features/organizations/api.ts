import type { SignalSummary } from '@/features/signals/types';
import { api, SINYALIO_API } from '@/shared/api/http';
import type { ListResult, PagedRequest, PagedResult } from '@/shared/api/types';
import type {
  AddOrganizationMember,
  CreateOrganization,
  InstitutionAction,
  MyOrganization,
  Organization,
  OrganizationArea,
  OrganizationExportFile,
  OrganizationMember,
  OrganizationRole,
  OrganizationSignalFilter,
  OrganizationSummary,
  OrganizationTrend,
  RecordInstitutionAction,
} from './types';

const organization = `${SINYALIO_API}/organization`;

/** Requests inside an organization carry its tenant id; the API checks the membership on each. */
export const organizationsApi = {
  getMine: () => api.get<ListResult<MyOrganization>>(`${SINYALIO_API}/my-organizations`),

  getMembers: (tenantId: string) =>
    api.get<ListResult<OrganizationMember>>(`${organization}/members`, { tenantId }),
  addMember: (tenantId: string, body: AddOrganizationMember) =>
    api.post<OrganizationMember>(`${organization}/members`, body, { tenantId }),
  changeMemberRole: (tenantId: string, id: string, role: OrganizationRole) =>
    api.put<OrganizationMember>(`${organization}/members/${id}/role`, { role }, { tenantId }),
  removeMember: (tenantId: string, id: string) => api.delete(`${organization}/members/${id}`, { tenantId }),

  getAreas: (tenantId: string) =>
    api.get<ListResult<OrganizationArea>>(`${organization}/areas`, { tenantId }),
  addArea: (tenantId: string, areaId: string) =>
    api.post<OrganizationArea>(`${organization}/areas`, { areaId }, { tenantId }),
  removeArea: (tenantId: string, id: string) => api.delete(`${organization}/areas/${id}`, { tenantId }),

  getSummary: (tenantId: string) =>
    api.get<OrganizationSummary>(`${organization}/insights/summary`, { tenantId }),
  getTrend: (tenantId: string) => api.get<OrganizationTrend>(`${organization}/insights/trend`, { tenantId }),
  getSignals: (tenantId: string, params: OrganizationSignalFilter & PagedRequest) =>
    api.get<PagedResult<SignalSummary>>(`${organization}/insights/signals`, { tenantId, params }),
  exportSignals: (tenantId: string, filter: OrganizationSignalFilter) =>
    api.post<OrganizationExportFile>(`${organization}/insights/export`, filter, { tenantId }),

  getActions: (tenantId: string, signalId: string) =>
    api.get<ListResult<InstitutionAction>>(`${organization}/signals/${signalId}/actions`, { tenantId }),
  recordAction: (tenantId: string, signalId: string, body: RecordInstitutionAction) =>
    api.post<InstitutionAction>(`${organization}/signals/${signalId}/actions`, body, { tenantId }),

  getAll: () => api.get<ListResult<Organization>>(`${SINYALIO_API}/platform/organizations`),
  create: (body: CreateOrganization) =>
    api.post<Organization>(`${SINYALIO_API}/platform/organizations`, body),
};
