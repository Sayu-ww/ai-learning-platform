import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  roomQueryKeys,
  useInviteToRoomMutation,
  useJoinRoomMutation,
  useLeaveRoomMutation,
  useRoomParticipantsQuery,
  useRoomQuery,
  useRoomSocket,
} from '@units/rooms';
import { useAuthStore } from '@units/auth';
import { roomMessageQueryKey } from '@units/room-chat';
import { useUserSearchQuery } from '@units/users';
import {
  parseVideoUrl,
  useRoomVideoQuery,
  useSetRoomVideoMutation,
  videoQueryKeys,
} from '@units/video-sync';
import { socketService } from '@shared/service/socket';
import type { RoomParticipantDetails } from '@units/rooms';
import type { Video } from '@units/video-sync';

export function useRoomSession(roomId: string | undefined) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const roomQuery = useRoomQuery(roomId);
  const participantsQuery = useRoomParticipantsQuery(roomId);
  const videoQuery = useRoomVideoQuery(roomId);
  const joinMutation = useJoinRoomMutation();
  const inviteMutation = useInviteToRoomMutation();
  const leaveMutation = useLeaveRoomMutation();
  const setVideoMutation = useSetRoomVideoMutation(roomId ?? '');

  const [videoDialogOpen, setVideoDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [inviteStatus, setInviteStatus] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoError, setVideoError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);

  const participants = participantsQuery.data ?? [];
  const isRoomParticipant = participants.some((participant) => participant.userId === user?.id);
  const userRole =
    participants.find((participant) => participant.userId === user?.id)?.role ?? 'participant';
  const isAdmin = ['owner', 'admin', 'moderator'].includes(userRole);
  const userSearchQuery = useUserSearchQuery(userSearch, inviteDialogOpen);
  const inviteCandidates = (userSearchQuery.data ?? []).filter(
    (candidate) =>
      candidate.id !== user?.id &&
      !participants.some((participant) => participant.userId === candidate.id),
  );

  const onRoomMessagesUpdated = useCallback(() => {
    if (roomId) {
      void queryClient.invalidateQueries({ queryKey: roomMessageQueryKey(roomId) });
    }
  }, [queryClient, roomId]);
  const { isConnected } = useRoomSocket(
    isRoomParticipant && !participantsQuery.isLoading ? roomId : undefined,
    onRoomMessagesUpdated,
  );

  useEffect(() => {
    if (isRoomParticipant && isConnected) {
      setIsConnecting(false);
      return;
    }

    if (isRoomParticipant && !participantsQuery.isLoading) {
      const timeout = window.setTimeout(() => setIsConnecting(false), 2000);
      return () => window.clearTimeout(timeout);
    }
  }, [isConnected, isRoomParticipant, participantsQuery.isLoading]);

  useEffect(() => {
    if (!roomId) return;
    const socket = socketService.getSocket();
    if (!socket) return;

    const onUserLeft = ({ userId }: { userId: string }) => {
      queryClient.setQueryData(
        roomQueryKeys.participants(roomId),
        (current: RoomParticipantDetails[] | undefined) =>
          current?.filter((participant) => participant.userId !== userId),
      );
    };
    const onVideoChanged = ({
      videoUrl: changedVideoUrl,
      videoId,
      videoSource,
      autoplay,
    }: {
      videoUrl: string;
      videoId: string;
      videoSource: Video['source'];
      autoplay?: boolean;
    }) => {
      queryClient.setQueryData(videoQueryKeys.roomVideo(roomId), {
        url: changedVideoUrl,
        videoId,
        source: videoSource,
        autoplay,
      });
    };

    socket.on('room:user-left', onUserLeft);
    socket.on('room:video-changed', onVideoChanged);
    return () => {
      socket.off('room:user-left', onUserLeft);
      socket.off('room:video-changed', onVideoChanged);
    };
  }, [queryClient, roomId]);

  const handleJoinRoom = () => {
    if (roomId) {
      joinMutation.mutate(roomId);
    }
  };

  const handleLeaveRoom = async () => {
    if (!roomId || !user?.id) return;

    await leaveMutation.mutateAsync({ roomId, userId: user.id });
    navigate('/rooms');
  };

  const handleVideoSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!roomId) return;

    const parsedVideo = parseVideoUrl(videoUrl);
    if (!parsedVideo) {
      setVideoError('Enter a valid YouTube video link.');
      return;
    }

    setVideoError(null);
    setVideoMutation.mutate(parsedVideo.url, {
      onSuccess: () => {
        setVideoDialogOpen(false);
        setVideoUrl('');
      },
    });
  };

  const handleInvite = (userId: string) => {
    if (!roomId) return;
    inviteMutation.mutate(
      { roomId, userId },
      {
        onSuccess: () =>
          setInviteStatus('Invitation sent. The user can accept it from the rooms page.'),
      },
    );
  };

  const handleInviteDialogChange = (open: boolean) => {
    setInviteDialogOpen(open);
    if (!open) {
      setUserSearch('');
      setInviteStatus('');
      inviteMutation.reset();
    }
  };

  const handleUserSearchChange = (value: string) => {
    setUserSearch(value);
    setInviteStatus('');
    inviteMutation.reset();
  };

  return {
    roomId,
    room: roomQuery.data,
    roomLoading: roomQuery.isLoading,
    roomError: roomQuery.isError,
    participants,
    participantsLoading: participantsQuery.isLoading,
    participantsError: participantsQuery.isError,
    isRoomParticipant,
    userRole,
    isGuest: user?.isGuest ?? false,
    accountRole: user?.role ?? 'student',
    isAdmin,
    isConnected,
    isConnecting,
    video: videoQuery.data ?? null,
    videoDialogOpen,
    setVideoDialogOpen,
    inviteDialogOpen,
    handleInviteDialogChange,
    userSearch,
    setUserSearch: handleUserSearchChange,
    inviteCandidates,
    searchingUsers: userSearchQuery.isLoading,
    userSearchError: userSearchQuery.isError,
    inviteStatus,
    invitePending: inviteMutation.isPending,
    inviteError: inviteMutation.isError,
    videoUrl,
    setVideoUrl,
    videoError,
    setVideoError,
    videoSaving: setVideoMutation.isPending,
    videoSaveError: setVideoMutation.isError,
    joinPending: joinMutation.isPending,
    joinError: joinMutation.isError,
    leavePending: leaveMutation.isPending,
    leaveError: leaveMutation.isError,
    handleJoinRoom,
    handleLeaveRoom,
    handleVideoSubmit,
    handleInvite,
    openInviteDialog: () => {
      setInviteStatus('');
      setInviteDialogOpen(true);
    },
    resetVideoMutation: () => setVideoMutation.reset(),
  };
}
