import { apiClient } from '@shared/api';
import type {
  CreateBranchInput,
  CreateJoinCodeInput,
  CreateOrganizationInput,
  JoinCodeResult,
  JoinCodeSummary,
  JoinPreview,
  JoinResult,
  BranchParticipant,
  LearningSpace,
  OrganizationMember,
  UpdateBranchInput,
} from '../type/organization.type';

export const organizationsApi = {
  listSpaces: async (): Promise<LearningSpace[]> =>
    (await apiClient.get<LearningSpace[]>('/organizations/spaces')).data,
  listBranchParticipants: async (branchId: string): Promise<BranchParticipant[]> =>
    (
      await apiClient.get<BranchParticipant[]>(
        `/organizations/branches/${branchId}/participants`,
      )
    ).data,
  create: async (input: CreateOrganizationInput): Promise<void> => {
    await apiClient.post('/organizations', input);
  },
  previewJoin: async (code: string): Promise<JoinPreview> =>
    (await apiClient.post<JoinPreview>('/organizations/join/preview', { code })).data,
  join: async (code: string): Promise<JoinResult> =>
    (await apiClient.post<JoinResult>('/organizations/join', { code })).data,
  rename: async (organizationId: string, name: string): Promise<void> => {
    await apiClient.patch(`/organizations/${organizationId}`, { name });
  },
  createBranch: async (organizationId: string, input: CreateBranchInput): Promise<void> => {
    await apiClient.post(`/organizations/${organizationId}/branches`, input);
  },
  updateBranch: async (
    organizationId: string,
    branchId: string,
    input: UpdateBranchInput,
  ): Promise<void> => {
    await apiClient.patch(`/organizations/${organizationId}/branches/${branchId}`, input);
  },
  archiveBranch: async (organizationId: string, branchId: string): Promise<void> => {
    await apiClient.delete(`/organizations/${organizationId}/branches/${branchId}`);
  },
  createJoinCode: async (
    organizationId: string,
    branchId: string,
    input: CreateJoinCodeInput,
  ): Promise<JoinCodeResult> =>
    (
      await apiClient.post<JoinCodeResult>(
        `/organizations/${organizationId}/branches/${branchId}/join-codes`,
        input,
      )
    ).data,
  listJoinCodes: async (organizationId: string, branchId: string): Promise<JoinCodeSummary[]> =>
    (
      await apiClient.get<JoinCodeSummary[]>(
        `/organizations/${organizationId}/branches/${branchId}/join-codes`,
      )
    ).data,
  revokeJoinCode: async (organizationId: string, codeId: string): Promise<void> => {
    await apiClient.delete(`/organizations/${organizationId}/join-codes/${codeId}`);
  },
  listMembers: async (organizationId: string): Promise<OrganizationMember[]> =>
    (await apiClient.get<OrganizationMember[]>(`/organizations/${organizationId}/members`)).data,
  updateMemberRole: async (
    organizationId: string,
    membershipId: string,
    role: 'teacher' | 'student',
  ): Promise<void> => {
    await apiClient.patch(`/organizations/${organizationId}/members/${membershipId}`, { role });
  },
  reviewMembership: async (
    organizationId: string,
    membershipId: string,
    approved: boolean,
  ): Promise<void> => {
    await apiClient.patch(`/organizations/${organizationId}/members/${membershipId}/review`, {
      approved,
    });
  },
  promoteMember: async (organizationId: string, membershipId: string): Promise<void> => {
    await apiClient.post(`/organizations/${organizationId}/members/${membershipId}/promote`);
  },
  removeMember: async (organizationId: string, membershipId: string): Promise<void> => {
    await apiClient.delete(`/organizations/${organizationId}/members/${membershipId}`);
  },
};
