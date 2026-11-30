import { useEffect, useState } from 'react';
import * as Y from 'yjs';
import { socketService } from '@shared/service/socket';

interface CodeSyncMessage {
  roomId: string;
  update: string;
}

const REMOTE_ORIGIN = 'remote-room-code';

export function useRoomCodeDocument(
  roomId: string,
  onCodeChange: (code: string) => void,
  onReady: () => void,
) {
  const [document] = useState(() => new Y.Doc());
  const codeText = document.getText('source');

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    const applyRemoteUpdate = ({ roomId: updateRoomId, update }: CodeSyncMessage) => {
      if (updateRoomId !== roomId || typeof update !== 'string') return;
      Y.applyUpdate(document, decodeUpdate(update), REMOTE_ORIGIN);
    };
    const handleSync = (message: CodeSyncMessage) => {
      applyRemoteUpdate(message);
      if (message.roomId === roomId) onReady();
    };
    const requestSync = () => socket.emit('code:sync-request', { roomId });
    const forwardLocalUpdate = (update: Uint8Array, origin: unknown) => {
      if (origin === REMOTE_ORIGIN) return;
      socket.emit('code:update', { roomId, update: encodeUpdate(update) });
    };

    socket.on('code:sync', handleSync);
    socket.on('code:update', applyRemoteUpdate);
    socket.on('connect', requestSync);
    document.on('update', forwardLocalUpdate);
    if (socket.connected) requestSync();

    return () => {
      socket.off('code:sync', handleSync);
      socket.off('code:update', applyRemoteUpdate);
      socket.off('connect', requestSync);
      document.off('update', forwardLocalUpdate);
    };
  }, [document, onReady, roomId]);

  useEffect(() => {
    const updateSnapshot = () => onCodeChange(codeText.toString());
    codeText.observe(updateSnapshot);
    updateSnapshot();
    return () => codeText.unobserve(updateSnapshot);
  }, [codeText, onCodeChange]);

  return { document, codeText };
}

function encodeUpdate(update: Uint8Array) {
  let binary = '';
  for (let offset = 0; offset < update.length; offset += 0x8000) {
    binary += String.fromCharCode(...update.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

function decodeUpdate(update: string) {
  const binary = atob(update);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}