import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showToast } from '@shared/service/notifications/toast.service';
import { organizationsApi } from '../api/organizations.api';
import type {
  CreateBranchInput,
  CreateJoinCodeInput,
  UpdateBranchInput,
} from '../type/organization.type';
import { useOrganizationWorkspaceStore } from './organization-workspace.store';

export const organizationQueryKeys = {
  spaces: ['organization-spaces'] as const,
  members: (organizationId: string) => ['organization-members', organizationId] as const,
  participants: (branchId: string) => ['organization-participants', branchId] as const,
  joinCodes: (organizationId: string, branchId: string) =>
    ['organization-join-codes', organizationId, branchId] as const,
};

export function useOrganizationSpacesQuery() {
  return useQuery({
    queryKey: organizationQueryKeys.spaces,
    queryFn: organizationsApi.listSpaces,
  });
}

export function useActiveLearningSpace() {
  const query = useOrganizationSpacesQuery();
  const selectedSpaceId = useOrganizationWorkspaceStore((state) => state.activeSpaceId);
  const spaces = query.data ?? [];
  const activeSpace =
    spaces.find(
      (space) =>
        space.id === selectedSpaceId &&
        (space.type === 'personal' || (space.status === 'active' && !space.branch?.archivedAt)),
    ) ?? spaces.find((space) => space.type === 'personal');

  return { ...query, activeSpace };
}

export function useOrganizationMembersQuery(organizationId: string | undefined) {
  return useQuery({
    queryKey: organizationQueryKeys.members(organizationId ?? ''),
    queryFn: () => organizationsApi.listMembers(organizationId ?? ''),
    enabled: Boolean(organizationId),
  });
}

export function useBranchParticipantsQuery(branchId: string | undefined) {
  return useQuery({
    queryKey: organizationQueryKeys.participants(branchId ?? ''),
    queryFn: () => organizationsApi.listBranchParticipants(branchId ?? ''),
    enabled: Boolean(branchId),
  });
}

export function useBranchJoinCodesQuery(organizationId: string, branchId: string) {
  return useQuery({
    queryKey: organizationQueryKeys.joinCodes(organizationId, branchId),
    queryFn: () => organizationsApi.listJoinCodes(organizationId, branchId),
    enabled: Boolean(organizationId && branchId),
  });
}

export function useOrganizationActions() {
  const client = useQueryClient();
  const invalidateSpaces = () =>
    client.invalidateQueries({ queryKey: organizationQueryKeys.spaces });
  const invalidateMembers = (organizationId: string) =>
    Promise.all([
      client.invalidateQueries({ queryKey: organizationQueryKeys.members(organizationId) }),
      invalidateSpaces(),
    ]);

  const create = useMutation({
    mutationFn: organizationsApi.create,
    onSuccess: invalidateSpaces,
  });
  const join = useMutation({
    mutationFn: organizationsApi.join,
    onSuccess: invalidateSpaces,
  });
  const previewJoin = useMutation({ mutationFn: organizationsApi.previewJoin });
  const rename = useMutation({
    mutationFn: ({ organizationId, name }: { organizationId: string; name: string }) =>
      organizationsApi.rename(organizationId, name),
    onSuccess: invalidateSpaces,
  });
  const createBranch = useMutation({
    mutationFn: ({ organizationId, input }: { organizationId: string; input: CreateBranchInput }) =>
      organizationsApi.createBranch(organizationId, input),
    onSuccess: invalidateSpaces,
  });
  const updateBranch = useMutation({
    mutationFn: ({
      organizationId,
      branchId,
      input,
    }: {
      organizationId: string;
      branchId: string;
      input: UpdateBranchInput;
    }) => organizationsApi.updateBranch(organizationId, branchId, input),
    onSuccess: invalidateSpaces,
  });
  const archiveBranch = useMutation({
    mutationFn: ({ organizationId, branchId }: { organizationId: string; branchId: string }) =>
      organizationsApi.archiveBranch(organizationId, branchId),
    onSuccess: invalidateSpaces,
  });
  const createJoinCode = useMutation({
    mutationFn: ({
      organizationId,
      branchId,
      input,
    }: {
      organizationId: string;
      branchId: string;
      input: CreateJoinCodeInput;
    }) => organizationsApi.createJoinCode(organizationId, branchId, input),
    onSuccess: (_result, { organizationId, branchId }) =>
      client.invalidateQueries({
        queryKey: organizationQueryKeys.joinCodes(organizationId, branchId),
      }),
  });
  const revokeJoinCode = useMutation({
    mutationFn: ({
      organizationId,
      codeId,
    }: {
      organizationId: string;
      branchId: string;
      codeId: string;
    }) => organizationsApi.revokeJoinCode(organizationId, codeId),
    onSuccess: (_result, { organizationId, branchId }) =>
      client.invalidateQueries({
        queryKey: organizationQueryKeys.joinCodes(organizationId, branchId),
      }),
  });
  const updateMemberRole = useMutation({
    mutationFn: ({
      organizationId,
      membershipId,
      role,
    }: {
      organizationId: string;
      membershipId: string;
      role: 'teacher' | 'student';
    }) => organizationsApi.updateMemberRole(organizationId, membershipId, role),
    onSuccess: (_result, { organizationId }) => invalidateMembers(organizationId),
  });
  const reviewMembership = useMutation({
    mutationFn: ({
      organizationId,
      membershipId,
      approved,
    }: {
      organizationId: string;
      membershipId: string;
      approved: boolean;
    }) => organizationsApi.reviewMembership(organizationId, membershipId, approved),
    onSuccess: async (_result, { organizationId, approved }) => {
      await invalidateMembers(organizationId);
      showToast(
        approved ? 'notifications.membershipApproved' : 'notifications.membershipRejected',
        'success',
      );
    },
  });
  const promoteMember = useMutation({
    mutationFn: ({
      organizationId,
      membershipId,
    }: {
      organizationId: string;
      membershipId: string;
    }) => organizationsApi.promoteMember(organizationId, membershipId),
    onSuccess: (_result, { organizationId }) => invalidateMembers(organizationId),
  });
  const removeMember = useMutation({
    mutationFn: ({
      organizationId,
      membershipId,
    }: {
      organizationId: string;
      membershipId: string;
    }) => organizationsApi.removeMember(organizationId, membershipId),
    onSuccess: (_result, { organizationId }) => invalidateMembers(organizationId),
  });

  return {
    create,
    join,
    previewJoin,
    rename,
    createBranch,
    updateBranch,
    archiveBranch,
    createJoinCode,
    revokeJoinCode,
    updateMemberRole,
    reviewMembership,
    promoteMember,
    removeMember,
  };
}
