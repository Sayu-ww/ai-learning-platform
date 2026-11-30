export { default as VideoPlayer } from './ui/video-player.component';
export { default as VideoQueue } from './ui/video-queue.component';
export { videoApi } from './api/video.api';
export {
  useRoomVideoQuery,
  useRoomVideoQueueQuery,
  useVideoProgressQuery,
  videoQueryKeys,
} from './service/query/video.query';
export {
  useAddVideoToQueueMutation,
  useAdvanceVideoQueueMutation,
  useRemoveVideoFromQueueMutation,
  useSaveVideoProgressMutation,
  useSetRoomVideoMutation,
} from './service/mutation/video.mutation';
export { parseVideoUrl } from './lib/parse-video-url.util';
export type {
  RoomVideoResponse,
  RoomVideoQueueItem,
  AdvanceVideoQueueResponse,
  SavedRoomVideoResponse,
  Video,
  VideoProgress,
  VideoSyncSnapshot,
  VideoSyncEvent,
  VideoSyncState,
} from './type/video.type';
