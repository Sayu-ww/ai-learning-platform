import { useCallback, useEffect, useRef, useState } from 'react';
import { socketService } from '@shared/service/socket';
import { useSaveVideoProgressMutation } from './mutation/video.mutation';
import { useVideoProgressQuery } from './query/video.query';
import type { VideoSyncSnapshot } from '../type/video.type';
import type { YouTubePlayer } from '../type/youtube-player.type';

interface Props {
  roomId: string;
  videoId: string;
  isAdmin: boolean;
  autoplay?: boolean;
}

interface VideoStateChangedEvent {
  isPlaying: boolean;
  currentTime: number;
  isSynchronized: boolean;
}

export function useVideoPlayer({ roomId, videoId, isAdmin, autoplay = false }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const playerReadyRef = useRef(false);
  const pendingSyncStateRef = useRef<VideoSyncSnapshot | null>(null);
  const applyingRemoteStateRef = useRef(false);
  const applyingRemoteStateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedProgressRef = useRef<number | null>(null);
  const progressLoadedRef = useRef(false);
  const initialProgressAppliedRef = useRef(false);
  const videoIdRef = useRef(videoId);
  const autoplayRef = useRef(autoplay);
  const endedVideoIdRef = useRef<string | null>(null);
  const isSynchronizedRef = useRef(false);
  const isAdminRef = useRef(isAdmin);
  const isPlayingRef = useRef(false);
  const [isReady, setIsReady] = useState(false);
  const [isSynchronized, setIsSynchronized] = useState(false);
  const progressQuery = useVideoProgressQuery(roomId, videoId);
  const saveProgressMutation = useSaveVideoProgressMutation(roomId, videoId);
  const { mutateAsync: saveVideoProgress } = saveProgressMutation;

  savedProgressRef.current = progressQuery.data?.playbackTime ?? null;
  progressLoadedRef.current = !progressQuery.isLoading;
  videoIdRef.current = videoId;
  autoplayRef.current = autoplay;

  useEffect(() => {
    isAdminRef.current = isAdmin;
  }, [isAdmin]);

  const applySyncState = useCallback((state: VideoSyncSnapshot) => {
    isPlayingRef.current = state.isPlaying;
    setIsSynchronized(state.mode === 'synchronized');
    isSynchronizedRef.current = state.mode === 'synchronized';

    if (state.mode !== 'synchronized') {
      pendingSyncStateRef.current = null;
      return;
    }

    const player = playerRef.current;
    if (!player || !playerReadyRef.current) {
      pendingSyncStateRef.current = state;
      return;
    }

    pendingSyncStateRef.current = null;
    applyingRemoteStateRef.current = true;
    player.seekTo(state.currentTime ?? 0, true);
    state.isPlaying ? player.playVideo() : player.pauseVideo();
    if (applyingRemoteStateTimerRef.current) {
      clearTimeout(applyingRemoteStateTimerRef.current);
    }
    applyingRemoteStateTimerRef.current = setTimeout(() => {
      applyingRemoteStateRef.current = false;
      applyingRemoteStateTimerRef.current = null;
    }, 500);
  }, []);

  useEffect(() => {
    initialProgressAppliedRef.current = false;
    endedVideoIdRef.current = null;
  }, [roomId, videoId]);

  useEffect(() => {
    const player = playerRef.current;
    if (
      !initialProgressAppliedRef.current &&
      player &&
      playerReadyRef.current &&
      progressLoadedRef.current
    ) {
      if (savedProgressRef.current && !autoplayRef.current) {
        player.seekTo(savedProgressRef.current, true);
      }
      initialProgressAppliedRef.current = true;
    }
  }, [progressQuery.data, progressQuery.isLoading]);

  const saveProgress = useCallback(async () => {
    const player = playerRef.current;
    if (!player || !playerReadyRef.current) return;

    const currentTime = player.getCurrentTime();
    if (currentTime <= 0) return;

    try {
      await saveVideoProgress({
        currentTime,
        duration: player.getDuration(),
      });
    } catch (error) {
      console.error('Failed to save video progress:', error);
    }
  }, [saveVideoProgress]);

  useEffect(() => {
    if (!isReady) return;

    void saveProgress();
    const interval = window.setInterval(() => void saveProgress(), 5000);
    return () => {
      window.clearInterval(interval);
      void saveProgress();
    };
  }, [isReady, saveProgress]);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    const requestSyncState = () => {
      socket.emit(
        'video:get-state',
        { roomId },
        (state: VideoSyncSnapshot & { error?: string }) => {
          if (state.error) {
            console.error('Failed to load video sync state:', state.error);
            return;
          }
          applySyncState(state);
        },
      );
    };
    const onStateChanged = ({ isPlaying, currentTime, isSynchronized }: VideoStateChangedEvent) => {
      if (isSynchronized) {
        applySyncState({ mode: 'synchronized', currentTime, isPlaying });
      } else {
        isPlayingRef.current = isPlaying;
        setIsSynchronized(false);
        isSynchronizedRef.current = false;
      }
    };
    const onSeekTo = ({ time }: { time: number }) => {
      const player = playerRef.current;
      if (player && playerReadyRef.current) {
        applyingRemoteStateRef.current = true;
        player.seekTo(time, true);
        if (applyingRemoteStateTimerRef.current) clearTimeout(applyingRemoteStateTimerRef.current);
        applyingRemoteStateTimerRef.current = setTimeout(() => {
          applyingRemoteStateRef.current = false;
          applyingRemoteStateTimerRef.current = null;
        }, 500);
      } else {
        pendingSyncStateRef.current = {
          mode: 'synchronized',
          currentTime: time,
          isPlaying: isPlayingRef.current,
        };
        setIsSynchronized(true);
        isSynchronizedRef.current = true;
      }
    };
    const onSyncEnabled = ({
      currentTime,
      isPlaying,
    }: {
      currentTime: number;
      isPlaying: boolean;
    }) => applySyncState({ mode: 'synchronized', currentTime, isPlaying });
    const onSyncDisabled = () => {
      setIsSynchronized(false);
      isSynchronizedRef.current = false;
      pendingSyncStateRef.current = null;
    };

    socket.on('video:state-changed', onStateChanged);
    socket.on('video:seek-to', onSeekTo);
    socket.on('video:sync-enabled', onSyncEnabled);
    socket.on('video:sync-disabled', onSyncDisabled);
    socket.on('connect', requestSyncState);
    if (socket.connected) requestSyncState();

    return () => {
      socket.off('video:state-changed', onStateChanged);
      socket.off('video:seek-to', onSeekTo);
      socket.off('video:sync-enabled', onSyncEnabled);
      socket.off('video:sync-disabled', onSyncDisabled);
      socket.off('connect', requestSyncState);
      if (applyingRemoteStateTimerRef.current) clearTimeout(applyingRemoteStateTimerRef.current);
    };
  }, [applySyncState, isReady, roomId]);

  useEffect(() => {
    setIsReady(false);
    playerReadyRef.current = false;
    const createPlayer = () => {
      const target = containerRef.current;
      if (!window.YT || !target) return;

      playerRef.current = new window.YT.Player(target, {
        videoId: videoIdRef.current,
        playerVars: { autoplay: 0, controls: 1 },
        events: {
          onReady: () => {
            playerReadyRef.current = true;
            setIsReady(true);
            if (autoplayRef.current) {
              playerRef.current?.loadVideoById(videoIdRef.current);
            } else if (pendingSyncStateRef.current) {
              applySyncState(pendingSyncStateRef.current);
            } else if (progressLoadedRef.current && !initialProgressAppliedRef.current) {
              if (savedProgressRef.current) {
                playerRef.current?.seekTo(savedProgressRef.current, true);
              }
              initialProgressAppliedRef.current = true;
            }
          },
          onStateChange: ({ data }) => {
            const socket = socketService.getSocket();
            const player = playerRef.current;
            if (!socket || !player || applyingRemoteStateRef.current) return;

            const time = player.getCurrentTime();
            if (data === 1) {
              isPlayingRef.current = true;
              if (isSynchronizedRef.current && isAdminRef.current) {
                socket.emit('video:play', { roomId, time });
              }
            } else if (data === 2) {
              isPlayingRef.current = false;
              if (isSynchronizedRef.current && isAdminRef.current) {
                socket.emit('video:pause', { roomId, time });
              }
            } else if (data === 3 && isSynchronizedRef.current && isAdminRef.current) {
              socket.emit('video:seek', { roomId, time });
            } else if (
              data === 0 &&
              isAdminRef.current &&
              endedVideoIdRef.current !== videoIdRef.current
            ) {
              endedVideoIdRef.current = videoIdRef.current;
              socket.emit('video:ended', { roomId, videoId: videoIdRef.current });
            }
          },
        },
      });
    };

    if (window.YT) {
      createPlayer();
    } else {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      window.onYouTubeIframeAPIReady = createPlayer;
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        document.head.appendChild(tag);
      }
    }

    return () => {
      if (window.onYouTubeIframeAPIReady === createPlayer) {
        window.onYouTubeIframeAPIReady = undefined;
      }
      playerRef.current?.destroy();
      playerRef.current = null;
      playerReadyRef.current = false;
    };
  }, [applySyncState, roomId]);

  useEffect(() => {
    if (playerReadyRef.current) {
      if (autoplay) {
        playerRef.current?.loadVideoById(videoId);
      } else {
        playerRef.current?.cueVideoById(videoId);
      }
    }
  }, [autoplay, videoId]);

  const emitPlayerCommand = (event: string, includeTime = false) => {
    const player = playerRef.current;
    const socket = socketService.getSocket();
    if (!player || !playerReadyRef.current || !socket) return;
    socket.emit(event, { roomId, ...(includeTime && { time: player.getCurrentTime() }) });
    return player;
  };

  return {
    containerRef,
    isReady,
    isSynchronized,
    progressError: progressQuery.isError,
    handleGatherAll: () => emitPlayerCommand('video:gather-all', true),
    handlePauseAll: () => emitPlayerCommand('video:pause-all')?.pauseVideo(),
    handleDisableSync: () => emitPlayerCommand('video:sync-disable'),
  };
}
