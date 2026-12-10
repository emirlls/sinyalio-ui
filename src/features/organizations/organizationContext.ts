import { useOutletContext } from 'react-router';
import type { PermissionChecks } from '@/features/auth/queries';
import type { MyOrganization } from './types';

export interface OrganizationContext {
  organization: MyOrganization;
  /** The member's permissions inside this organization. */
  permissions: PermissionChecks;
}

/** The organization the pages under the organization layout work in. */
export const useOrganizationContext = () => useOutletContext<OrganizationContext>();
