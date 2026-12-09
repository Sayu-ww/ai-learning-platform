import { useCallback, useState } from 'react';
import { JoinRoomPrompt } from './join-room-prompt.component';
import { useRoomSession } from '../service/use-room-session.hook';
import type { RoomPanel, RoomStage } from './room-tools-navigation.component';
import { getVisibleRoomNavigationState } from '../lib/room-tools-navigation.lib';
import { useRoomToolsPolicy } from '../service/use-room-tools-policy.hook';
import { RoomSessionContent } from './room-session-content.component';
import { RoomSessionState } from './room-session-state.component';

interface Props {
  roomId: string | undefined;
}

export function RoomSession({ roomId }: Props) {
  const session = useRoomSession(roomId);
  const toolPolicy = useRoomToolsPolicy(session.room?.branchId);
  const [stage, setStage] = useState<RoomStage>('video');
  const [activePanel, setActivePanel] = useState<RoomPanel | null>(null);
  const [openedStages, setOpenedStages] = useState<Set<RoomStage>>(() => new Set(['code']));
  const [openedPanels, setOpenedPanels] = useState<Set<RoomPanel>>(() => new Set(['voice']));
  const [codeSnapshot, setCodeSnapshot] = useState({ roomId, code: '' });
  const [codeReadyRoomId, setCodeReadyRoomId] = useState<string | undefined>();
  const sharedCode = codeSnapshot.roomId === roomId ? codeSnapshot.code : '';
  const { role, enabledTools } = toolPolicy;
  const isRoomAdmin = session.isAdmin || role === 'admin' || role === 'teacher';
  const canAccessQueue =
    !session.isGuest && (role ? role !== 'student' : session.accountRole !== 'student');
  const visibleTools = canAccessQueue
    ? enabledTools
    : enabledTools.filter((tool) => tool !== 'queue');
  const navigationState = getVisibleRoomNavigationState(
    stage,
    activePanel,
    openedStages,
    openedPanels,
    visibleTools,
  );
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
    if (panel === 'room-chat' || panel === 'ai-chat') setStage('video');
    setActivePanel((current) => (current === panel ? null : panel));
  };
  const openVideoQueue = () => {
    setOpenedPanels((current) => new Set(current).add('queue'));
    setActivePanel('queue');
  };

  if (session.roomLoading || session.participantsLoading) {
    return (
      <RoomSessionState
        message={session.roomLoading ? 'Loading study room...' : 'Checking room membership...'}
      />
    );
  }

  if (toolPolicy.isLoading) {
    return <RoomSessionState message="Loading organization room settings..." />;
  }

  if (toolPolicy.isError) {
    return (
      <RoomSessionState
        tone="destructive"
        message="Could not verify this organization room's settings."
      />
    );
  }

  if (!toolPolicy.hasAccess) {
    return (
      <RoomSessionState
        tone="destructive"
        message="You do not have access to this organization's branch."
      />
    );
  }

  if (!session.roomId || session.roomError || !session.room) {
    return <RoomSessionState tone="destructive" message="This room could not be found." />;
  }

  if (session.participantsError) {
    return (
      <RoomSessionState
        tone="destructive"
        message="Could not load room membership. Please refresh and try again."
      />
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
    <RoomSessionContent
      session={session}
      roomId={session.roomId}
      room={session.room}
      participants={session.participants}
      enabledTools={visibleTools}
      isAdmin={isRoomAdmin}
      stage={navigationState.stage ?? 'video'}
      activePanel={navigationState.activePanel}
      openedStages={navigationState.openedStages}
      openedPanels={navigationState.openedPanels}
      sharedCode={sharedCode}
      isCodeReady={codeReadyRoomId === session.roomId}
      onStageChange={handleStageChange}
      onPanelToggle={handlePanelToggle}
      onOpenVideoQueue={openVideoQueue}
      onSharedCodeChange={handleCodeChange}
      onCodeReady={handleCodeReady}
    />
  );
}
