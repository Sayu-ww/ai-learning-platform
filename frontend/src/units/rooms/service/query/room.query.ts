import { useQuery } from '@tanstack/react-query';
import { roomsApi } from '../../api/rooms.api';

export const roomQueryKeys = {
  all: ['rooms'] as const,
  mine: () => [...roomQueryKeys.all, 'mine'] as const,
  public: (limit: number) => [...roomQueryKeys.all, 'public', limit] as const,
  invites: () => [...roomQueryKeys.all, 'invites'] as const,
  detail: (roomId: string) => [...roomQueryKeys.all, 'detail', roomId] as const,
  participants: (roomId: string) => [...roomQueryKeys.all, 'participants', roomId] as const,
};

export function useMyRoomsQuery() {
  return useQuery({
    queryKey: roomQueryKeys.mine(),
    queryFn: roomsApi.getMyRooms,
  });
}

export function usePublicRoomsQuery(limit = 20) {
  return useQuery({
    queryKey: roomQueryKeys.public(limit),
    queryFn: () => roomsApi.getPublicRooms(limit),
  });
}

export function useRoomInvitesQuery() {
  return useQuery({
    queryKey: roomQueryKeys.invites(),
    queryFn: roomsApi.getMyInvites,
  });
}

export function useRoomQuery(roomId: string | undefined) {
  return useQuery({
    queryKey: roomQueryKeys.detail(roomId ?? ''),
    queryFn: () => {
      if (!roomId) throw new Error('Room ID is required');
      return roomsApi.getRoom(roomId);
    },
    enabled: Boolean(roomId),
  });
}

export function useRoomParticipantsQuery(roomId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: roomQueryKeys.participants(roomId ?? ''),
    queryFn: () => {
      if (!roomId) throw new Error('Room ID is required');
      return roomsApi.getParticipants(roomId);
    },
    enabled: Boolean(roomId) && enabled,
    refetchInterval: 5000,
  });
}
