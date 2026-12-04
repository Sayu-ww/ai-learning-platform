import { apiClient } from '@shared/api';
import type {
  ManagedAIModel,
  OrganizationAISettings,
  RoomAIAccess,
  UpdateOrganizationAISettings,
} from '../type/managed-ai.type';
import type { AIMessage } from '../type/ai-chat.type';

export const managedAIApi = {
  listModels: async (roomId?: string): Promise<ManagedAIModel[]> =>
    (await apiClient.get<ManagedAIModel[]>('/ai/catalog', { params: { roomId } })).data,
  getOrganizationSettings: async (organizationId: string): Promise<OrganizationAISettings> =>
    (await apiClient.get<OrganizationAISettings>(`/ai/organizations/${organizationId}/settings`))
      .data,
  updateOrganizationSettings: async (
    organizationId: string,
    settings: UpdateOrganizationAISettings,
  ) =>
    (
      await apiClient.patch<OrganizationAISettings>(
        `/ai/organizations/${organizationId}/settings`,
        settings,
      )
    ).data,
  getRoomAccess: async (roomId: string): Promise<RoomAIAccess> =>
    (await apiClient.get<RoomAIAccess>(`/ai/rooms/${roomId}/access`)).data,
  updateRoomSettings: async (roomId: string, enabled: boolean) =>
    (await apiClient.patch(`/ai/rooms/${roomId}/access`, { enabled })).data,
  updateParticipantAccess: async (roomId: string, userId: string, enabled: boolean) =>
    (await apiClient.patch(`/ai/rooms/${roomId}/participants`, { userId, enabled })).data,
  sendMessage: async (
    roomId: string | undefined,
    model: string,
    messages: AIMessage[],
    context: string,
    files: File[],
  ): Promise<string> => {
    const attachments = await parseTextAttachments(files);
    const lastUserMessageIndex = messages.map(({ role }) => role).lastIndexOf('user');
    const conversation = messages.map((message, index) => ({
      role: message.role,
      content:
        index === lastUserMessageIndex && attachments.length
          ? [
              message.content,
              ...attachments.map(({ name, text }) => `\n\n[Attachment: ${name}]\n${text}`),
            ].join('')
          : message.content,
    }));
    const response = await apiClient.post<{ content: string }>('/ai/chat', {
      ...(roomId ? { roomId } : {}),
      model,
      messages: conversation,
      context,
    });
    return response.data.content;
  },
};

async function parseTextAttachments(files: File[]) {
  let remainingTextBudget = 256 * 1024;
  return Promise.all(
    files.map(async (file) => {
      const byteLimit = Math.min(file.size, remainingTextBudget);
      remainingTextBudget -= byteLimit;
      const text = await file.slice(0, byteLimit).text();
      return {
        name: file.name,
        text:
          file.size > byteLimit
            ? `${text}\n[Content truncated due to the AI context limit.]`
            : text,
      };
    }),
  );
}
