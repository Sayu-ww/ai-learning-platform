import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { managedAIApi } from '../api/managed-ai.api';

export const managedAIQueryKeys = {
  models: (roomId?: string) => ['managed-ai-models', roomId ?? 'personal'] as const,
  organizationSettings: (organizationId: string) =>
    ['managed-ai-organization-settings', organizationId] as const,
  roomAccess: (roomId: string) => ['managed-ai-room-access', roomId] as const,
};

export function useManagedAIModelsQuery(roomId?: string, enabled = true) {
  return useQuery({
    queryKey: managedAIQueryKeys.models(roomId),
    queryFn: () => managedAIApi.listModels(roomId),
    enabled,
  });
}

export function useManagedAIOrganizationSettingsQuery(organizationId: string) {
  return useQuery({
    queryKey: managedAIQueryKeys.organizationSettings(organizationId),
    queryFn: () => managedAIApi.getOrganizationSettings(organizationId),
    enabled: Boolean(organizationId),
  });
}

export function useManagedAIRoomAccessQuery(roomId: string) {
  return useQuery({
    queryKey: managedAIQueryKeys.roomAccess(roomId),
    queryFn: () => managedAIApi.getRoomAccess(roomId),
    enabled: Boolean(roomId),
    refetchInterval: 5000,
  });
}

export function useUpdateOrganizationAISettingsMutation(organizationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: Parameters<typeof managedAIApi.updateOrganizationSettings>[1]) =>
      managedAIApi.updateOrganizationSettings(organizationId, settings),
    onSuccess: (settings) =>
      queryClient.setQueryData(managedAIQueryKeys.organizationSettings(organizationId), settings),
  });
}

export function useUpdateRoomAISettingsMutation(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => managedAIApi.updateRoomSettings(roomId, enabled),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: managedAIQueryKeys.roomAccess(roomId) }),
  });
}

export function useUpdateRoomAIParticipantMutation(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, enabled }: { userId: string; enabled: boolean }) =>
      managedAIApi.updateParticipantAccess(roomId, userId, enabled),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: managedAIQueryKeys.roomAccess(roomId) }),
  });
}
