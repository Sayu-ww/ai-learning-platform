export { default as VideoPlayer } from './ui/VideoPlayer';
export { default as VideoQueue } from './ui/VideoQueue';
export { videoApi } from './api/video.api';
export {
  useRoomVideoQuery,
  useRoomVideoQueueQuery,
  useVideoProgressQuery,
  videoQueryKeys,
} from './service/query/video-queries';
export {
  useAddVideoToQueueMutation,
  useAdvanceVideoQueueMutation,
  useRemoveVideoFromQueueMutation,
  useSaveVideoProgressMutation,
  useSetRoomVideoMutation,
} from './service/mutation/video-mutations';
export { parseVideoUrl } from './lib/parse-video-url';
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
} from './type/video.types';
