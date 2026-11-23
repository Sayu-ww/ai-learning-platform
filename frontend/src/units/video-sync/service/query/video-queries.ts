import { useQuery } from '@tanstack/react-query';
import { videoApi } from '../../api/video.api';

export const videoQueryKeys = {
  roomVideo: (roomId: string) => ['room-video', roomId] as const,
  roomQueue: (roomId: string) => ['room-video-queue', roomId] as const,
  progress: (roomId: string, videoId: string) => ['video-progress', roomId, videoId] as const,
};

export function useRoomVideoQuery(roomId: string | undefined) {
  return useQuery({
    queryKey: videoQueryKeys.roomVideo(roomId ?? ''),
    queryFn: () => videoApi.getRoomVideo(roomId!),
    enabled: Boolean(roomId),
  });
}

export function useRoomVideoQueueQuery(roomId: string | undefined) {
  return useQuery({
    queryKey: videoQueryKeys.roomQueue(roomId ?? ''),
    queryFn: () => videoApi.getRoomVideoQueue(roomId!),
    enabled: Boolean(roomId),
  });
}

export function useVideoProgressQuery(roomId: string, videoId: string) {
  return useQuery({
    queryKey: videoQueryKeys.progress(roomId, videoId),
    queryFn: () => videoApi.getProgress(roomId, videoId),
    enabled: Boolean(roomId && videoId),
  });
}
