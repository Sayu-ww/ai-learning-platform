import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface OrganizationWorkspaceState {
  activeSpaceId: string;
  setActiveSpaceId: (spaceId: string) => void;
}

export const useOrganizationWorkspaceStore = create<OrganizationWorkspaceState>()(
  persist(
    (set) => ({
      activeSpaceId: 'personal',
      setActiveSpaceId: (activeSpaceId) => set({ activeSpaceId }),
    }),
    { name: 'organization-workspace' },
  ),
);
