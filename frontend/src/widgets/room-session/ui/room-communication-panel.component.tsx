import { AnimatedIcon, Button } from '@shared/ui';
import { AIChat } from '@units/ai-chat';
import { RoomChat } from '@units/room-chat';
import type { RoomToolId } from '@units/room-tools';
import type { RoomParticipantDetails } from '@units/rooms';
import type { RoomVideoResponse } from '@units/video-sync';
import { VideoQueue } from '@units/video-sync';
import { VoiceChat } from '@units/voice-chat';
import { Bot, ListVideo, MessageCircle, Mic, Users, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { RoomPanel } from '../lib/room-tools-navigation.lib';
import { ManagedAIRoomControls } from './managed-ai-controls.component';
import { ParticipantsPanel } from './participants-panel.component';

interface Props {
  roomId: string;
  roomName: string;
  branchId: string | null;
  video: RoomVideoResponse | null;
  sharedCode: string;
  isCodeReady: boolean;
  activePanel: RoomPanel | null;
  openedPanels: Set<RoomPanel>;
  onPanelToggle: (panel: RoomPanel) => void;
  participants: RoomParticipantDetails[];
  currentVideoId: string | null;
  enabledTools: RoomToolId[];
  isAdmin: boolean;
  canAccessQueue: boolean;
  isVisible: boolean;
}

export function RoomCommunicationPanel({
  roomId,
  roomName,
  branchId,
  video,
  sharedCode,
  isCodeReady,
  activePanel,
  openedPanels,
  onPanelToggle,
  participants,
  currentVideoId,
  enabledTools,
  isAdmin,
  canAccessQueue,
  isVisible,
}: Props) {
  const { t } = useTranslation();
  const tabs: Array<{
    id: RoomPanel;
    Icon: typeof MessageCircle;
    label: string;
  }> = [];

  if (enabledTools.includes('chats')) {
    tabs.push(
      {
        id: 'room-chat',
        Icon: MessageCircle,
        label: t('roomTools.room-chat'),
      },
      {
        id: 'ai-chat',
        Icon: Bot,
        label: t('roomTools.ai-chat'),
      },
    );
  }
  if (enabledTools.includes('participants')) {
    tabs.push({
      id: 'participants',
      Icon: Users,
      label: t('roomTools.participants'),
    });
  }
  if (enabledTools.includes('queue') && canAccessQueue) {
    tabs.push({
      id: 'queue',
      Icon: ListVideo,
      label: t('roomTools.queue'),
    });
  }
  if (enabledTools.includes('voice')) {
    tabs.push({
      id: 'voice',
      Icon: Mic,
      label: t('roomTools.voice'),
    });
  }

  if (!tabs.some(({ id }) => openedPanels.has(id))) return null;

  return (
    <aside
      aria-label={t('roomTools.communication')}
      hidden={!isVisible}
      className="bg-background flex h-[min(54dvh,32rem)] min-h-72 w-full min-w-0 shrink-0 flex-col rounded-xl border xl:h-full xl:min-h-0 xl:w-80"
    >
      <header className="flex items-center gap-1 border-b p-2">
        <div
          role="tablist"
          aria-label={t('roomTools.communication')}
          className="flex min-w-0 flex-1"
        >
          {tabs.map(({ id, Icon, label }) => (
            <button
              key={id}
              id={`room-${id}-tab`}
              type="button"
              role="tab"
              aria-selected={activePanel === id}
              aria-controls={`room-${id}-panel`}
              aria-label={label}
              title={label}
              onClick={() => {
                if (activePanel !== id) onPanelToggle(id);
              }}
              className="text-muted-foreground aria-selected:text-foreground hover:bg-muted inline-flex min-w-0 flex-1 items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs aria-selected:font-medium sm:gap-2 sm:px-2 sm:text-sm"
            >
              <AnimatedIcon
                icon={Icon}
                motion={id === 'voice' ? 'toggle' : 'press'}
                className="shrink-0"
              />
            </button>
          ))}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t('roomTools.closeCommunication')}
          onClick={() => activePanel && onPanelToggle(activePanel)}
        >
          <AnimatedIcon icon={X} motion="turn" />
        </Button>
      </header>
      <div
        id="room-room-chat-panel"
        role="tabpanel"
        aria-labelledby="room-room-chat-tab"
        hidden={activePanel !== 'room-chat'}
        className="flex min-h-0 flex-1 flex-col"
      >
        {openedPanels.has('room-chat') && (
          <RoomChat roomId={roomId} className="h-full min-h-0 rounded-none border-0 shadow-none" />
        )}
      </div>
      <div
        id="room-ai-chat-panel"
        role="tabpanel"
        aria-labelledby="room-ai-chat-tab"
        hidden={activePanel !== 'ai-chat'}
        className="flex min-h-0 flex-1 flex-col"
      >
        {openedPanels.has('ai-chat') && (
          <>
            {branchId && <ManagedAIRoomControls roomId={roomId} />}
            <AIChat
              key={roomId}
              roomId={roomId}
              roomName={roomName}
              video={video}
              sharedCode={sharedCode}
              isCodeReady={isCodeReady}
              managed={Boolean(branchId)}
              className="h-full min-h-0 flex-1 rounded-none border-0 shadow-none"
            />
          </>
        )}
      </div>
      <div
        id="room-participants-panel"
        role="tabpanel"
        aria-labelledby="room-participants-tab"
        hidden={activePanel !== 'participants'}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        {openedPanels.has('participants') && <ParticipantsPanel participants={participants} />}
      </div>
      <div
        id="room-queue-panel"
        role="tabpanel"
        aria-labelledby="room-queue-tab"
        hidden={activePanel !== 'queue'}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        {canAccessQueue && openedPanels.has('queue') && (
          <VideoQueue roomId={roomId} currentVideoId={currentVideoId} isAdmin={isAdmin} />
        )}
      </div>
      <div
        id="room-voice-panel"
        role="tabpanel"
        aria-labelledby="room-voice-tab"
        hidden={activePanel !== 'voice'}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        {openedPanels.has('voice') && <VoiceChat roomId={roomId} />}
      </div>
    </aside>
  );
}
