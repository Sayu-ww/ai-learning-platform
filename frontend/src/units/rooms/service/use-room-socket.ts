import { useEffect, useState } from 'react';
import { socketService } from '@shared/service/socket';

interface RoomJoinResponse {
  error?: string;
  success?: boolean;
}

interface RoomMessagesUpdatedEvent {
  roomId: string;
}

export function useRoomSocket(
  roomId: string | undefined,
  onMessagesUpdated?: (roomId: string) => void,
) {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = roomId ? socketService.getSocket() : null;
    if (!roomId || !socket) {
      setIsConnected(false);
      return;
    }

    let active = true;
    const joinRoom = () => {
      socket.emit('room:join', { roomId }, (response: RoomJoinResponse) => {
        if (active) {
          setIsConnected(Boolean(response?.success && !response.error));
        }
      });
    };
    const onDisconnect = () => setIsConnected(false);
    const onRoomMessagesUpdated = (data: RoomMessagesUpdatedEvent) => {
      if (data.roomId === roomId) {
        onMessagesUpdated?.(roomId);
      }
    };

    socket.on('connect', joinRoom);
    socket.on('disconnect', onDisconnect);
    socket.on('room:messages-updated', onRoomMessagesUpdated);
    if (socket.connected) {
      joinRoom();
    }

    return () => {
      active = false;
      socket.off('connect', joinRoom);
      socket.off('disconnect', onDisconnect);
      socket.off('room:messages-updated', onRoomMessagesUpdated);
      if (socket.connected) {
        socket.emit('room:leave', { roomId });
      }
      setIsConnected(false);
    };
  }, [roomId, onMessagesUpdated]);

  return { isConnected };
}
