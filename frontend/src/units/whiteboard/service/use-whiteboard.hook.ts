import { useCallback, useEffect, useRef } from 'react';
import {
  CaptureUpdateAction,
  reconcileElements,
} from '@excalidraw/excalidraw';
import type { RemoteExcalidrawElement } from '@excalidraw/excalidraw/data/reconcile';
import type { OrderedExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { socketService } from '@shared/service/socket';

interface Props {
  roomId: string;
}

interface RoomBoardScene {
  roomId: string;
  elements: RemoteExcalidrawElement[];
  files: BinaryFiles;
  hasScene?: boolean;
}

export function useWhiteboard({ roomId }: Props) {
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const pendingSceneRef = useRef<RoomBoardScene | null>(null);
  const broadcastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSceneSignatureRef = useRef('');

  const broadcastScene = useCallback(
    (elements: readonly OrderedExcalidrawElement[], files: BinaryFiles) => {
      if (broadcastTimerRef.current) clearTimeout(broadcastTimerRef.current);
      broadcastTimerRef.current = setTimeout(() => {
        const sceneData = { elements, files };
        const signature = JSON.stringify(sceneData);
        if (signature === lastSceneSignatureRef.current) return;
        if (new TextEncoder().encode(signature).byteLength > 850_000) {
          apiRef.current?.setToast({
            message: 'This scene is too large to sync. Remove large images and try again.',
          });
          return;
        }
        lastSceneSignatureRef.current = signature;
        socketService.getSocket()?.emit('board:scene', { roomId, ...sceneData });
      }, 250);
    },
    [roomId],
  );

  const applyScene = useCallback((scene: RoomBoardScene) => {
    const api = apiRef.current;
    if (!api) {
      pendingSceneRef.current = scene;
      return;
    }

    const localElements = api.getSceneElementsIncludingDeleted();
    const mergedElements = reconcileElements(
      localElements,
      scene.elements,
      api.getAppState(),
    );
    const mergedFiles = { ...api.getFiles(), ...scene.files };
    if (Object.keys(scene.files).length) api.addFiles(Object.values(scene.files));
    api.updateScene({
      elements: mergedElements,
      captureUpdate: CaptureUpdateAction.NEVER,
    });
    lastSceneSignatureRef.current = JSON.stringify({
      elements: mergedElements,
      files: mergedFiles,
    });

    if (scene.hasScene === false) {
      broadcastScene(mergedElements, mergedFiles);
    }
  }, [broadcastScene]);

  const handleAPI = useCallback((api: ExcalidrawImperativeAPI) => {
    apiRef.current = api;
    const pendingScene = pendingSceneRef.current;
    if (pendingScene) {
      pendingSceneRef.current = null;
      applyScene(pendingScene);
    }
    socketService.getSocket()?.emit('board:sync-request', { roomId });
  }, [applyScene, roomId]);

  const handleChange = useCallback(
    (elements: readonly OrderedExcalidrawElement[], _appState: unknown, files: BinaryFiles) => {
      broadcastScene(elements, files);
    },
    [broadcastScene],
  );

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;
    const handleRemoteScene = (scene: RoomBoardScene) => {
      if (scene.roomId === roomId && Array.isArray(scene.elements)) applyScene(scene);
    };
    const handleConnect = () => socket.emit('board:sync-request', { roomId });
    socket.on('board:scene', handleRemoteScene);
    socket.on('connect', handleConnect);
    if (socket.connected && apiRef.current) handleConnect();
    return () => {
      socket.off('board:scene', handleRemoteScene);
      socket.off('connect', handleConnect);
      if (broadcastTimerRef.current) clearTimeout(broadcastTimerRef.current);
      apiRef.current = null;
    };
  }, [applyScene, roomId]);

  return {
    handleAPI,
    handleChange,
  };
}
