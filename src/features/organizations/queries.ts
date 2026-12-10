import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useIsAuthenticated, usePermissions } from '@/features/auth/queries';
import { pageRequest } from '@/shared/api/types';
import { OrganizationPermissions } from '@/shared/domain/permissions';
import { organizationsApi } from './api';
import { pickOrganization } from './model/activeOrganization';
import { downloadCsv, signalsCsvName } from './model/csvFile';
import { useOrganizationStore } from './organizationStore';
import type {
  AddOrganizationMember,
  CreateOrganization,
  OrganizationRole,
  OrganizationSignalFilter,
  RecordInstitutionAction,
} from './types';

export const organizationKeys = {
  mine: () => ['organizations', 'mine'] as const,
  all: () => ['organizations', 'all'] as const,
  /** Everything of one organization, so a change can refresh all of it. */
  of: (tenantId: string) => ['organization', tenantId] as const,
  members: (tenantId: string) => ['organization', tenantId, 'members'] as const,
  areas: (tenantId: string) => ['organization', tenantId, 'areas'] as const,
  insights: (tenantId: string) => ['organization', tenantId, 'insights'] as const,
  actions: (tenantId: string, signalId: string) => ['organization', tenantId, 'actions', signalId] as const,
};

export const useMyOrganizations = () => {
  const authenticated = useIsAuthenticated();
  const { has } = usePermissions();
  return useQuery({
    queryKey: organizationKeys.mine(),
    queryFn: async () => (await organizationsApi.getMine()).items,
    enabled: authenticated && has(OrganizationPermissions.Default),
    staleTime: 5 * 60_000,
  });
};

/** The organization the pages work in, kept in step with the ones the person still belongs to. */
export const useActiveOrganization = () => {
  const organizations = useMyOrganizations();
  const chosenId = useOrganizationStore((s) => s.tenantId);
  const select = useOrganizationStore((s) => s.select);
  const active = organizations.data ? pickOrganization(organizations.data, chosenId) : null;

  useEffect(() => {
    if (organizations.data && (active?.id ?? null) !== chosenId) select(active?.id ?? null);
  }, [organizations.data, active?.id, chosenId, select]);

  return { organizations, active, select };
};

export const useOrganizationSummary = (tenantId: string) =>
  useQuery({
    queryKey: [...organizationKeys.insights(tenantId), 'summary'],
    queryFn: () => organizationsApi.getSummary(tenantId),
  });

export const useOrganizationTrend = (tenantId: string) =>
  useQuery({
    queryKey: [...organizationKeys.insights(tenantId), 'trend'],
    queryFn: () => organizationsApi.getTrend(tenantId),
  });

export const useOrganizationSignals = (tenantId: string, filter: OrganizationSignalFilter, page: number) =>
  useQuery({
    queryKey: [...organizationKeys.insights(tenantId), 'signals', filter, page],
    queryFn: () => organizationsApi.getSignals(tenantId, { ...filter, ...pageRequest(page) }),
    placeholderData: keepPreviousData,
  });

export const useExportSignals = (tenantId: string) =>
  useMutation({
    mutationFn: (filter: OrganizationSignalFilter) => organizationsApi.exportSignals(tenantId, filter),
    // Named on the person's own day; the server's clock is UTC.
    onSuccess: (file) => downloadCsv(signalsCsvName(new Date()), file.content),
  });

export const useOrganizationMembers = (tenantId: string) =>
  useQuery({
    queryKey: organizationKeys.members(tenantId),
    queryFn: async () => (await organizationsApi.getMembers(tenantId)).items,
  });

/** Member changes move permissions too, so the organization's configuration is refreshed as well. */
const useMemberMutation = <T>(tenantId: string, mutationFn: (input: T) => Promise<unknown>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: organizationKeys.members(tenantId) }),
        queryClient.invalidateQueries({ queryKey: organizationKeys.mine() }),
        queryClient.invalidateQueries({ queryKey: ['application-configuration'] }),
      ]),
  });
};

export const useAddMember = (tenantId: string) =>
  useMemberMutation(tenantId, (body: AddOrganizationMember) => organizationsApi.addMember(tenantId, body));

export const useChangeMemberRole = (tenantId: string) =>
  useMemberMutation(tenantId, ({ id, role }: { id: string; role: OrganizationRole }) =>
    organizationsApi.changeMemberRole(tenantId, id, role),
  );

export const useRemoveMember = (tenantId: string) =>
  useMemberMutation(tenantId, (id: string) => organizationsApi.removeMember(tenantId, id));

export const useOrganizationAreas = (tenantId: string) =>
  useQuery({
    queryKey: organizationKeys.areas(tenantId),
    queryFn: async () => (await organizationsApi.getAreas(tenantId)).items,
  });

/** The areas decide every number, so insights are refreshed with them. */
const useAreaMutation = <T>(tenantId: string, mutationFn: (input: T) => Promise<unknown>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: organizationKeys.of(tenantId) }),
  });
};

export const useAddArea = (tenantId: string) =>
  useAreaMutation(tenantId, (areaId: string) => organizationsApi.addArea(tenantId, areaId));

export const useRemoveArea = (tenantId: string) =>
  useAreaMutation(tenantId, (id: string) => organizationsApi.removeArea(tenantId, id));

export const useInstitutionActions = (tenantId: string, signalId: string) =>
  useQuery({
    queryKey: organizationKeys.actions(tenantId, signalId),
    queryFn: async () => (await organizationsApi.getActions(tenantId, signalId)).items,
  });

/** The signal's public page shows the statement too, so signals are refreshed with the organization's data. */
export const useRecordAction = (tenantId: string, signalId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RecordInstitutionAction) => organizationsApi.recordAction(tenantId, signalId, body),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: organizationKeys.of(tenantId) }),
        queryClient.invalidateQueries({ queryKey: ['signals'] }),
      ]),
  });
};

export const useAllOrganizations = () =>
  useQuery({
    queryKey: organizationKeys.all(),
    queryFn: async () => (await organizationsApi.getAll()).items,
  });

export const useCreateOrganization = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateOrganization) => organizationsApi.create(body),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: organizationKeys.all() }),
        queryClient.invalidateQueries({ queryKey: organizationKeys.mine() }),
      ]),
  });
};
