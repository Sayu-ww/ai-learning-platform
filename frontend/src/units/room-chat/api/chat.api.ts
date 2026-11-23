import { apiClient } from '@shared/api';
import type { RoomMessage } from '../type/chat.types';

export const chatApi = {
  getRoomMessages: async (roomId: string): Promise<RoomMessage[]> => {
    const response = await apiClient.get(`/rooms/${roomId}/messages`);
    return response.data;
  },

  sendRoomMessage: async (
    roomId: string,
    content: string,
    fileIds: string[],
  ): Promise<RoomMessage> => {
    const response = await apiClient.post(`/rooms/${roomId}/messages`, { content, fileIds });
    return response.data;
  },
};
