import { OrganizationKind, OrganizationRole } from '../types';

const kindKeys = {
  [OrganizationKind.Municipality]: 'municipality',
  [OrganizationKind.ServiceProvider]: 'serviceProvider',
  [OrganizationKind.Research]: 'research',
  [OrganizationKind.Company]: 'company',
  [OrganizationKind.Other]: 'other',
} as const;

const roleKeys = {
  [OrganizationRole.Owner]: 'owner',
  [OrganizationRole.Admin]: 'admin',
  [OrganizationRole.Analyst]: 'analyst',
  [OrganizationRole.Viewer]: 'viewer',
} as const;

/** The label key under `organization.kind`. */
export const kindKey = (kind: OrganizationKind) => kindKeys[kind];

/** The label key under `organization.role`. */
export const roleKey = (role: OrganizationRole) => roleKeys[role];
