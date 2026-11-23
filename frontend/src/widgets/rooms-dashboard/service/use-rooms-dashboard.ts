import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  roomQueryKeys,
  useAcceptRoomInviteMutation,
  useCreateRoomMutation,
  useDeleteRoomMutation,
  useJoinRoomMutation,
  useMyRoomsQuery,
  usePublicRoomsQuery,
  useRejectRoomInviteMutation,
  useRoomInvitesQuery,
} from '@units/rooms';
import { socketService } from '@shared/service/socket';

export function useRoomsDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const myRoomsQuery = useMyRoomsQuery();
  const publicRoomsQuery = usePublicRoomsQuery();
  const invitesQuery = useRoomInvitesQuery();
  const createRoomMutation = useCreateRoomMutation();
  const deleteRoomMutation = useDeleteRoomMutation();
  const joinRoomMutation = useJoinRoomMutation();
  const acceptInviteMutation = useAcceptRoomInviteMutation();
  const rejectInviteMutation = useRejectRoomInviteMutation();

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    const onInviteCreated = () => {
      void queryClient.invalidateQueries({ queryKey: roomQueryKeys.invites() });
    };

    socket.on('room:invite-created', onInviteCreated);
    return () => {
      socket.off('room:invite-created', onInviteCreated);
    };
  }, [queryClient]);

  return {
    myRooms: myRoomsQuery.data ?? [],
    loadingMyRooms: myRoomsQuery.isLoading,
    publicRooms: publicRoomsQuery.data ?? [],
    loadingPublicRooms: publicRoomsQuery.isLoading,
    invites: invitesQuery.data ?? [],
    loadingInvites: invitesQuery.isLoading,
    invitesError: invitesQuery.isError,
    createRoomMutation,
    deleteRoomMutation,
    joinRoomMutation,
    acceptInvite: (inviteId: string) =>
      acceptInviteMutation.mutate(inviteId, {
        onSuccess: (room) => navigate(`/rooms/${room.id}`),
      }),
    acceptInvitePending: acceptInviteMutation.isPending,
    acceptInviteError: acceptInviteMutation.isError,
    rejectInvite: (inviteId: string) => rejectInviteMutation.mutate(inviteId),
    rejectInvitePending: rejectInviteMutation.isPending,
    rejectInviteError: rejectInviteMutation.isError,
  };
}
