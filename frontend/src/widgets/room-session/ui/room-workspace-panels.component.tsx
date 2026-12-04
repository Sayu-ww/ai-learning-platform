import { VideoQueue } from '@units/video-sync';
import type { RoomParticipantDetails } from '@units/rooms';
import { VoiceChat } from '@units/voice-chat';
import { ParticipantsPanel } from './participants-panel.component';
import type { RoomPanel } from './room-tools-navigation.component';

interface Props {
  roomId: string;
  videoId: string | null;
  participants: RoomParticipantDetails[];
  isAdmin: boolean;
  activePanel: RoomPanel | null;
  openedPanels: Set<RoomPanel>;
}

export function RoomWorkspacePanels({
  roomId,
  videoId,
  participants,
  isAdmin,
  activePanel,
  openedPanels,
}: Props) {
  if (!openedPanels.size) return null;

  return (
    <aside className={activePanel ? 'w-full space-y-4 lg:w-80 lg:shrink-0' : 'hidden'}>
      <div className="space-y-4">
        {openedPanels.has('voice') && (
          <div hidden={activePanel !== 'voice'}>
            <VoiceChat roomId={roomId} />
          </div>
        )}
        {openedPanels.has('participants') && (
          <div hidden={activePanel !== 'participants'}>
            <ParticipantsPanel participants={participants} />
          </div>
        )}
        {openedPanels.has('queue') && (
          <div hidden={activePanel !== 'queue'}>
            <VideoQueue roomId={roomId} currentVideoId={videoId} isAdmin={isAdmin} />
          </div>
        )}
      </div>
    </aside>
  );
}
