import { DEFAULT_ROOM_TOOL_IDS } from '@units/room-tools';
import { useOrganizationSpacesQuery } from '@units/organizations';

export function useRoomToolsPolicy(branchId: string | null | undefined) {
  const spacesQuery = useOrganizationSpacesQuery();
  const branchSpace = branchId
    ? spacesQuery.data?.find(
        (space) => space.type === 'organization' && space.branch?.id === branchId,
      )
    : undefined;
  const branch = branchSpace?.type === 'organization' ? branchSpace.branch : undefined;

  return {
    branch,
    role: branchSpace?.type === 'organization' ? branchSpace.role : undefined,
    enabledTools: branchId ? (branch?.enabledTools ?? []) : DEFAULT_ROOM_TOOL_IDS,
    isLoading: Boolean(branchId && spacesQuery.isLoading),
    isError: Boolean(branchId && spacesQuery.isError),
    hasAccess: !branchId || Boolean(branch),
  };
}
