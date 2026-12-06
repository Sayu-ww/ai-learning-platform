import { Card, CardContent } from '@shared/ui';
import type { RoomToolId } from '@units/room-tools';
import type { Room, RoomParticipantDetails } from '@units/rooms';
import type { useRoomSession } from '../service/use-room-session.hook';
import type { RoomPanel, RoomStage } from './room-tools-navigation.component';
import { RoomToolsNavigation } from './room-tools-navigation.component';
import { RoomHeader } from './room-header.component';
import { RoomWorkspace } from './room-workspace.component';
import { RoomSessionDialogs } from './room-session-dialogs.component';

interface Props {
  session: ReturnType<typeof useRoomSession>;
  roomId: string;
  room: Room;
  participants: RoomParticipantDetails[];
  enabledTools: RoomToolId[];
  isAdmin: boolean;
  stage: RoomStage;
  activePanel: RoomPanel | null;
  openedStages: Set<RoomStage>;
  openedPanels: Set<RoomPanel>;
  sharedCode: string;
  isCodeReady: boolean;
  onStageChange: (stage: RoomStage) => void;
  onPanelToggle: (panel: RoomPanel) => void;
  onOpenVideoQueue: () => void;
  onSharedCodeChange: (code: string) => void;
  onCodeReady: () => void;
}

export function RoomSessionContent({
  session,
  roomId,
  room,
  participants,
  enabledTools,
  isAdmin,
  stage,
  activePanel,
  openedStages,
  openedPanels,
  sharedCode,
  isCodeReady,
  onStageChange,
  onPanelToggle,
  onOpenVideoQueue,
  onSharedCodeChange,
  onCodeReady,
}: Props) {
  return (
    <div className="space-y-5">
      <RoomHeader
        room={room}
        role={session.userRole}
        participantCount={participants.length}
        isAdmin={isAdmin}
        isConnecting={session.isConnecting}
        isConnected={session.isConnected}
        isLeaving={session.leavePending}
        onInvite={session.openInviteDialog}
        onLeave={() => void session.handleLeaveRoom()}
        roomToolsNavigation={
          enabledTools.length ? (
            <RoomToolsNavigation
              stage={stage}
              activePanel={activePanel}
              enabledTools={enabledTools}
              onStageChange={onStageChange}
              onPanelToggle={onPanelToggle}
            />
          ) : null
        }
      />
      {session.leaveError && (
        <p role="alert" className="text-destructive text-sm">
          Could not leave the room. Please try again.
        </p>
      )}
      {enabledTools.length ? (
        <RoomWorkspace
          roomId={roomId}
          roomName={room.name}
          roomDescription={room.description ?? null}
          branchId={room.branchId ?? null}
          video={session.video}
          sharedCode={sharedCode}
          onSharedCodeChange={onSharedCodeChange}
          onCodeReady={onCodeReady}
          isCodeReady={isCodeReady}
          participants={participants}
          isAdmin={isAdmin}
          onAddVideo={() => session.setVideoDialogOpen(true)}
          stage={stage}
          activePanel={activePanel}
          enabledTools={enabledTools}
          openedStages={openedStages}
          openedPanels={openedPanels}
          onOpenVideoQueue={onOpenVideoQueue}
        />
      ) : (
        <Card>
          <CardContent className="text-muted-foreground p-6 text-sm">
            No room tools are enabled. Ask an organization administrator to update the branch
            settings.
          </CardContent>
        </Card>
      )}
      <RoomSessionDialogs session={session} />
    </div>
  );
}
