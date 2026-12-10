import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storageKeys } from '@/shared/lib/storage';

interface OrganizationState {
  /** The organization (ABP tenant) the organization pages work in; null until one is chosen. */
  tenantId: string | null;
  select: (tenantId: string | null) => void;
  clear: () => void;
}

/**
 * The chosen organization is only a choice of context: the API checks an active membership on every organization
 * request, so a stale or edited value cannot grant access.
 */
export const useOrganizationStore = create<OrganizationState>()(
  persist(
    (set) => ({
      tenantId: null,
      select: (tenantId) => set({ tenantId }),
      clear: () => set({ tenantId: null }),
    }),
    { name: storageKeys.organization, storage: createJSONStorage(() => localStorage) },
  ),
);
