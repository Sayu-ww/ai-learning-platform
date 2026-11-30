export interface Video {
  id: string;
  source: 'youtube' | 'vimeo' | 'rutube' | 'archive';
  externalId: string;
  title: string;
  description?: string;
  duration?: number;
  thumbnailUrl?: string;
  metadata?: Record<string, unknown>;
  addedBy: string;
  createdAt: Date;
}

export interface VideoSyncState {
  id: string;
  roomId: string;
  mode: 'independent' | 'synchronized';
  currentTime: number;
  isPlaying: boolean;
  lastUpdatedBy?: string;
  updatedAt: Date;
}

export interface VideoSyncEvent {
  roomId: string;
  time?: number;
  isPlaying?: boolean;
}

export interface VideoSyncSnapshot {
  mode: 'independent' | 'synchronized';
  currentTime: number | null;
  isPlaying: boolean;
}

export interface RoomVideoResponse {
  url: string;
  source: Video['source'];
  videoId: string;
  autoplay?: boolean;
}

export interface RoomVideoQueueItem {
  id: string;
  roomId: string;
  videoUrl: string;
  videoSource: Video['source'];
  videoId: string;
  addedBy: string;
  createdAt: string;
}

export interface AdvanceVideoQueueResponse {
  video: RoomVideoResponse | null;
  advanced: boolean;
}

export interface SavedRoomVideoResponse {
  currentVideoUrl: string;
  currentVideoId: string;
  currentVideoSource: Video['source'];
}

export interface VideoProgress {
  playbackTime: number;
  duration: number | null;
}
