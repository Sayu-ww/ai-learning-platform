export interface ManagedAIModel {
  id: string;
  name: string;
}

export interface OrganizationAISettings {
  enabled: boolean;
  billingMode: 'platform' | 'byok';
  allowedModels: string[];
  hasProviderApiKey: boolean;
  monthlyRequestLimit: number;
  monthlyUsage: number;
  catalog: ManagedAIModel[];
}

export interface UpdateOrganizationAISettings {
  enabled: boolean;
  billingMode: 'platform' | 'byok';
  allowedModels: string[];
  providerApiKey?: string;
  clearProviderApiKey?: boolean;
}

export interface RoomAIAccess {
  enabled: boolean;
  organizationEnabled: boolean;
  userEnabled: boolean;
  canManage: boolean;
  blockedUserIds: string[];
  eligibleUserIds: string[];
}
