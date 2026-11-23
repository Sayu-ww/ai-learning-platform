import { Card, CardContent } from '@shared/ui';
import { AddVideoDialog } from './AddVideoDialog';
import { InviteDialog } from './InviteDialog';
import { JoinRoomPrompt } from './JoinRoomPrompt';
import { RoomHeader } from './RoomHeader';
import { RoomWorkspace } from './RoomWorkspace';
import { useRoomSession } from '../service/use-room-session';

interface Props {
  roomId: string | undefined;
}

export function RoomSession({ roomId }: Props) {
  const session = useRoomSession(roomId);

  if (session.roomLoading || session.participantsLoading) {
    return (
      <Card>
        <CardContent className="text-muted-foreground p-6 text-sm">
          {session.roomLoading ? 'Loading study room...' : 'Checking room membership...'}
        </CardContent>
      </Card>
    );
  }

  if (!session.roomId || session.roomError || !session.room) {
    return (
      <Card>
        <CardContent className="text-destructive p-6 text-sm">
          This room could not be found.
        </CardContent>
      </Card>
    );
  }

  if (session.participantsError) {
    return (
      <Card>
        <CardContent className="text-destructive p-6 text-sm">
          Could not load room membership. Please refresh and try again.
        </CardContent>
      </Card>
    );
  }

  if (!session.isRoomParticipant) {
    return (
      <JoinRoomPrompt
        room={session.room}
        isJoining={session.joinPending}
        hasJoinError={session.joinError}
        onJoin={session.handleJoinRoom}
      />
    );
  }

  return (
    <div className="space-y-5">
      <RoomHeader
        room={session.room}
        role={session.userRole}
        participantCount={session.participants.length}
        isAdmin={session.isAdmin}
        isConnecting={session.isConnecting}
        isConnected={session.isConnected}
        isLeaving={session.leavePending}
        onInvite={session.openInviteDialog}
        onLeave={() => void session.handleLeaveRoom()}
      />
      {session.leaveError && (
        <p role="alert" className="text-destructive text-sm">
          Could not leave the room. Please try again.
        </p>
      )}
      <RoomWorkspace
        roomId={session.roomId}
        video={session.video}
        participants={session.participants}
        isAdmin={session.isAdmin}
        onAddVideo={() => session.setVideoDialogOpen(true)}
      />
      <AddVideoDialog
        open={session.videoDialogOpen}
        videoUrl={session.videoUrl}
        videoError={session.videoError}
        isSaving={session.videoSaving}
        hasSaveError={session.videoSaveError}
        onOpenChange={(open) => {
          session.setVideoDialogOpen(open);
          if (!open) session.setVideoError(null);
        }}
        onVideoUrlChange={(value) => {
          session.setVideoUrl(value);
          session.setVideoError(null);
          session.resetVideoMutation();
        }}
        onSubmit={session.handleVideoSubmit}
      />
      <InviteDialog
        open={session.inviteDialogOpen}
        search={session.userSearch}
        candidates={session.inviteCandidates}
        isSearching={session.searchingUsers}
        hasSearchError={session.userSearchError}
        status={session.inviteStatus}
        isInviting={session.invitePending}
        hasInviteError={session.inviteError}
        onOpenChange={session.handleInviteDialogChange}
        onSearchChange={(value) => {
          session.setUserSearch(value);
        }}
        onInvite={session.handleInvite}
      />
    </div>
  );
}
