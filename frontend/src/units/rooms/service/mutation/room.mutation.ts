import { useMutation, useQueryClient } from '@tanstack/react-query';
import { roomsApi } from '../../api/rooms.api';
import type { CreateRoomRequest } from '../../type/room.type';
import { roomQueryKeys } from '../query/room.query';

export function useCreateRoomMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: roomsApi.create,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: roomQueryKeys.mine() }),
        queryClient.invalidateQueries({ queryKey: roomQueryKeys.public(20) }),
      ]);
    },
  });
}

export function useUpdateRoomMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ roomId, data }: { roomId: string; data: Partial<CreateRoomRequest> }) =>
      roomsApi.updateRoom(roomId, data),
    onSuccess: async (room) => {
      queryClient.setQueryData(roomQueryKeys.detail(room.id), room);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: roomQueryKeys.mine() }),
        queryClient.invalidateQueries({ queryKey: roomQueryKeys.public(20) }),
      ]);
    },
  });
}

export function useDeleteRoomMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: roomsApi.deleteRoom,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: roomQueryKeys.mine() }),
        queryClient.invalidateQueries({ queryKey: roomQueryKeys.all }),
      ]);
    },
  });
}

export function useJoinRoomMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: roomsApi.joinRoom,
    onSuccess: async (_room, roomId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: roomQueryKeys.mine() }),
        queryClient.invalidateQueries({ queryKey: roomQueryKeys.participants(roomId) }),
      ]);
    },
  });
}

export function useAcceptRoomInviteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: roomsApi.acceptInvite,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: roomQueryKeys.invites() }),
        queryClient.invalidateQueries({ queryKey: roomQueryKeys.mine() }),
      ]);
    },
  });
}

export function useRejectRoomInviteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: roomsApi.rejectInvite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: roomQueryKeys.invites() }),
  });
}

export function useInviteToRoomMutation() {
  return useMutation({
    mutationFn: ({ roomId, userId }: { roomId: string; userId: string }) =>
      roomsApi.inviteUser(roomId, userId),
  });
}

export function useLeaveRoomMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ roomId, userId }: { roomId: string; userId: string }) =>
      roomsApi.removeParticipant(roomId, userId),
    onSuccess: async (_result, { roomId, userId }) => {
      queryClient.setQueryData(
        roomQueryKeys.participants(roomId),
        (participants: Awaited<ReturnType<typeof roomsApi.getParticipants>> | undefined) =>
          participants?.filter((participant) => participant.userId !== userId),
      );
      await queryClient.invalidateQueries({ queryKey: roomQueryKeys.mine() });
    },
  });
}
