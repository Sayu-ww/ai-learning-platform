import { useEffect, useState } from 'react';
import { socketService } from '@lib/socket/socket.service';
import { useAuthStore } from '@stores/auth.store';

export const useSocket = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      socketService.connect();
      return () => {
        socketService.disconnect();
      };
    }
  }, [isAuthenticated]);

  return socketService;
};

export const useRoomSocket = (
  roomId: string | undefined,
  onMessagesUpdated?: (roomId: string) => void,
) => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!roomId) {
      setIsConnected(false);
      return;
    }

    const socket = socketService.connect();
    if (!socket) {
      setIsConnected(false);
      return;
    }

    setIsConnected(false);

    let active = true;
    const joinRoom = () => {
      socket.emit('room:join', { roomId }, (response: { error?: string; success?: boolean }) => {
        if (!active) return;
        if (response?.error) {
          console.error('Failed to join room via socket:', response.error);
          setIsConnected(false);
        } else if (response?.success) {
          console.log('Successfully joined room via socket:', roomId);
          setIsConnected(true);
        }
      });
    };
    const onDisconnect = () => setIsConnected(false);
    const onRoomMessagesUpdated = (data: { roomId: string }) => {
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
        socket.emit('room:leave', { roomId }, (response: any) => {
          if (response?.success) {
            console.log('Left room via socket:', roomId);
          }
        });
      }
      setIsConnected(false);
    };
  }, [roomId, onMessagesUpdated]);

  return { isConnected };
};
