import { useMutation, useQueryClient } from '@tanstack/react-query';
import { videoApi } from '../../api/video.api';
import { videoQueryKeys } from '../query/video-queries';

export function useSetRoomVideoMutation(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (videoUrl: string) => videoApi.setRoomVideo(roomId, videoUrl),
    onSuccess: (video) => {
      queryClient.setQueryData(videoQueryKeys.roomVideo(roomId), {
        url: video.currentVideoUrl,
        videoId: video.currentVideoId,
        source: video.currentVideoSource,
      });
    },
  });
}

export function useAddVideoToQueueMutation(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (videoUrl: string) => videoApi.addVideoToQueue(roomId, videoUrl),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: videoQueryKeys.roomQueue(roomId) }),
  });
}

export function useRemoveVideoFromQueueMutation(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (queueItemId: string) => videoApi.removeVideoFromQueue(roomId, queueItemId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: videoQueryKeys.roomQueue(roomId) }),
  });
}

export function useAdvanceVideoQueueMutation(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (currentVideoId: string | null) =>
      videoApi.advanceVideoQueue(roomId, currentVideoId),
    onSuccess: ({ video, advanced }) => {
      if (advanced && video) {
        queryClient.setQueryData(videoQueryKeys.roomVideo(roomId), video);
      }
      return queryClient.invalidateQueries({ queryKey: videoQueryKeys.roomQueue(roomId) });
    },
  });
}

export function useSaveVideoProgressMutation(roomId: string, videoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ currentTime, duration }: { currentTime: number; duration?: number }) =>
      videoApi.saveProgress(roomId, videoId, currentTime, duration),
    onSuccess: (progress) => {
      queryClient.setQueryData(videoQueryKeys.progress(roomId, videoId), progress);
    },
  });
}
