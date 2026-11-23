import { apiClient } from '@shared/api';
import type {
  AdvanceVideoQueueResponse,
  RoomVideoQueueItem,
  RoomVideoResponse,
  SavedRoomVideoResponse,
  VideoProgress,
} from '../type/video.types';

export const videoApi = {
  setRoomVideo: async (roomId: string, videoUrl: string): Promise<SavedRoomVideoResponse> => {
    const response = await apiClient.post(`/rooms/${roomId}/video`, { videoUrl });
    return response.data;
  },

  getRoomVideo: async (roomId: string): Promise<RoomVideoResponse | null> => {
    const response = await apiClient.get(`/rooms/${roomId}/video`);
    return response.data;
  },

  getRoomVideoQueue: async (roomId: string): Promise<RoomVideoQueueItem[]> => {
    const response = await apiClient.get(`/rooms/${roomId}/video/queue`);
    return response.data;
  },

  addVideoToQueue: async (roomId: string, videoUrl: string): Promise<RoomVideoQueueItem> => {
    const response = await apiClient.post(`/rooms/${roomId}/video/queue`, { videoUrl });
    return response.data;
  },

  removeVideoFromQueue: async (roomId: string, queueItemId: string): Promise<void> => {
    await apiClient.delete(`/rooms/${roomId}/video/queue/${queueItemId}`);
  },

  advanceVideoQueue: async (
    roomId: string,
    currentVideoId: string | null,
  ): Promise<AdvanceVideoQueueResponse> => {
    const response = await apiClient.post(`/rooms/${roomId}/video/queue/next`, {
      currentVideoId,
    });
    return response.data;
  },

  saveProgress: async (
    roomId: string,
    videoId: string,
    currentTime: number,
    duration?: number,
  ): Promise<VideoProgress> => {
    const response = await apiClient.post(`/rooms/${roomId}/video/progress`, {
      videoId,
      currentTime,
      duration,
    });
    return response.data;
  },

  getProgress: async (roomId: string, videoId: string): Promise<VideoProgress | null> => {
    const response = await apiClient.get(`/rooms/${roomId}/video/${videoId}/progress`);
    return response.data;
  },
};
