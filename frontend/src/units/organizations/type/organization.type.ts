import type { RoomToolId } from '@units/room-tools';

export interface OrganizationBranch {
  id: string;
  name: string;
  enabledTools: RoomToolId[];
  joinRequiresApproval: boolean;
  archivedAt: string | null;
}

export interface PersonalSpace {
  type: 'personal';
  id: 'personal';
  name: string;
}

export interface OrganizationSpace {
  type: 'organization';
  id: string;
  membershipId: string;
  organization: { id: string; name: string };
  branch: OrganizationBranch | null;
  role: 'admin' | 'teacher' | 'student';
  status: 'pending' | 'active';
}

export type LearningSpace = PersonalSpace | OrganizationSpace;

export interface JoinPreview {
  organization: { id: string; name: string };
  branch: { id: string; name: string };
  requiresApproval: boolean;
  role: 'student';
}

export interface JoinResult {
  id: string;
  role: 'student';
  status: 'pending' | 'active';
  organization: { id: string; name: string };
  branch: { id: string; name: string };
}

export interface OrganizationMember {
  id: string;
  organizationId: string;
  branchId: string | null;
  userId: string;
  role: 'admin' | 'teacher' | 'student';
  status: 'pending' | 'active';
  createdAt: string;
  email: string;
  displayName: string | null;
  branchName: string | null;
  membershipType: 'branch' | 'administrator';
}

export interface BranchParticipant {
  userId: string;
  displayName: string | null;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  isGuest: boolean;
}

export interface CreateOrganizationInput {
  name: string;
  branchName?: string;
}

export interface CreateBranchInput {
  name: string;
  joinRequiresApproval?: boolean;
  enabledTools?: RoomToolId[];
}

export interface UpdateBranchInput {
  name?: string;
  joinRequiresApproval?: boolean;
  enabledTools?: RoomToolId[];
}

export interface CreateJoinCodeInput {
  expiresInDays: number;
  maxUses?: number;
  requiresApproval?: boolean;
}

export interface JoinCodeResult {
  id: string;
  code: string;
  expiresAt: string;
  maxUses: number;
  requiresApproval: boolean;
}

export interface JoinCodeSummary {
  id: string;
  expiresAt: string;
  maxUses: number;
  usedCount: number;
  requiresApproval: boolean;
  revokedAt: string | null;
  createdAt: string;
}
