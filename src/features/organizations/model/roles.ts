import { OrganizationRole } from '../types';

export const organizationRoles = [
  OrganizationRole.Owner,
  OrganizationRole.Admin,
  OrganizationRole.Analyst,
  OrganizationRole.Viewer,
] as const;

/** The roles a member may give: only an owner makes owners (the API refuses the rest). */
export const grantableRoles = (actorRole: OrganizationRole) =>
  actorRole === OrganizationRole.Owner
    ? organizationRoles
    : organizationRoles.filter((r) => r !== OrganizationRole.Owner);
