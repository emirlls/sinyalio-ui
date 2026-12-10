import type { MyOrganization } from '../types';

/** The organization to work in: the one chosen before while the person still belongs to it, else the first. */
export const pickOrganization = (organizations: MyOrganization[], chosenId: string | null) =>
  organizations.find((o) => o.id === chosenId) ?? organizations[0] ?? null;
