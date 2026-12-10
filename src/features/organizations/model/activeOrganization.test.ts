import { describe, expect, it } from 'vitest';
import { OrganizationKind, OrganizationRole, type MyOrganization } from '../types';
import { pickOrganization } from './activeOrganization';

const org = (id: string): MyOrganization => ({
  id,
  name: id,
  kind: OrganizationKind.Municipality,
  role: OrganizationRole.Viewer,
});

describe('pickOrganization', () => {
  it('keeps the chosen organization while the person belongs to it', () => {
    expect(pickOrganization([org('a'), org('b')], 'b')?.id).toBe('b');
  });

  it('falls back to the first when the chosen one is gone', () => {
    expect(pickOrganization([org('a'), org('b')], 'removed')?.id).toBe('a');
  });

  it('is null without organizations', () => {
    expect(pickOrganization([], 'a')).toBeNull();
  });
});
