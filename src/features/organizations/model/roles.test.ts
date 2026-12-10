import { describe, expect, it } from 'vitest';
import { OrganizationRole } from '../types';
import { grantableRoles } from './roles';

describe('grantableRoles', () => {
  it('lets an owner give every role', () => {
    expect(grantableRoles(OrganizationRole.Owner)).toContain(OrganizationRole.Owner);
  });

  it('keeps the owner role from an admin', () => {
    expect(grantableRoles(OrganizationRole.Admin)).toEqual([
      OrganizationRole.Admin,
      OrganizationRole.Analyst,
      OrganizationRole.Viewer,
    ]);
  });
});
