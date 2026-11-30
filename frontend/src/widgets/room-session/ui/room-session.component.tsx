import { useCallback, useState } from 'react';
import { Card, CardContent } from '@shared/ui';
import { AddVideoDialog } from './add-video-dialog.component';
import { InviteDialog } from './invite-dialog.component';
import { JoinRoomPrompt } from './join-room-prompt.component';
import { RoomHeader } from './room-header.component';
import { RoomWorkspace } from './room-workspace.component';
import { useRoomSession } from '../service/use-room-session.hook';
import { RoomToolsNavigation } from './room-tools-navigation.component';
import type { RoomPanel, RoomStage } from './room-tools-navigation.component';

interface Props {
  roomId: string | undefined;
}

export function RoomSession({ roomId }: Props) {
  const session = useRoomSession(roomId);
  const [stage, setStage] = useState<RoomStage>('video');
  const [activePanel, setActivePanel] = useState<RoomPanel | null>(null);
  const [openedStages, setOpenedStages] = useState<Set<RoomStage>>(() => new Set(['code']));
  const [openedPanels, setOpenedPanels] = useState<Set<RoomPanel>>(() => new Set(['voice']));
  const [codeSnapshot, setCodeSnapshot] = useState({ roomId, code: '' });
  const [codeReadyRoomId, setCodeReadyRoomId] = useState<string | undefined>();
  const sharedCode = codeSnapshot.roomId === roomId ? codeSnapshot.code : '';
  const handleCodeChange = useCallback(
    (code: string) => setCodeSnapshot({ roomId, code }),
    [roomId],
  );
  const handleCodeReady = useCallback(() => setCodeReadyRoomId(roomId), [roomId]);

  const handleStageChange = (nextStage: RoomStage) => {
    setOpenedStages((current) => new Set(current).add(nextStage));
    setStage(nextStage);
    setActivePanel(null);
  };
  const handlePanelToggle = (panel: RoomPanel) => {
    setOpenedPanels((current) => new Set(current).add(panel));
    setActivePanel((current) => (current === panel ? null : panel));
  };
  const openVideoQueue = () => {
    setOpenedPanels((current) => new Set(current).add('queue'));
    setActivePanel('queue');
  };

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
        roomToolsNavigation={
          <RoomToolsNavigation
            stage={stage}
            activePanel={activePanel}
            onStageChange={handleStageChange}
            onPanelToggle={handlePanelToggle}
          />
        }
      />
      {session.leaveError && (
        <p role="alert" className="text-destructive text-sm">
          Could not leave the room. Please try again.
        </p>
      )}
      <RoomWorkspace
        roomId={session.roomId}
        roomName={session.room.name}
        video={session.video}
        sharedCode={sharedCode}
        onSharedCodeChange={handleCodeChange}
        onCodeReady={handleCodeReady}
        isCodeReady={codeReadyRoomId === session.roomId}
        participants={session.participants}
        isAdmin={session.isAdmin}
        onAddVideo={() => session.setVideoDialogOpen(true)}
        stage={stage}
        activePanel={activePanel}
        openedStages={openedStages}
        openedPanels={openedPanels}
        onOpenVideoQueue={openVideoQueue}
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
