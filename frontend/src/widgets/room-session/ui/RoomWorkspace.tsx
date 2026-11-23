import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import { cn } from '@shared/lib';
import { AIChat } from '@units/ai-chat';
import { RoomChat } from '@units/room-chat';
import { VideoQueue } from '@units/video-sync';
import type { RoomParticipantDetails } from '@units/rooms';
import type { RoomVideoResponse } from '@units/video-sync';
import { VoiceChat } from '@units/voice-chat';
import { Whiteboard } from '@units/whiteboard';
import { ParticipantsPanel } from './ParticipantsPanel';
import { RoomToolsNavigation } from './RoomToolsNavigation';
import type { RoomPanel, RoomStage } from './RoomToolsNavigation';
import { RoomVideoStage } from './RoomVideoStage';

interface Props {
  roomId: string;
  video: RoomVideoResponse | null;
  participants: RoomParticipantDetails[];
  isAdmin: boolean;
  onAddVideo: () => void;
}

export function RoomWorkspace({ roomId, video, participants, isAdmin, onAddVideo }: Props) {
  const [stage, setStage] = useState<RoomStage>('video');
  const [activePanel, setActivePanel] = useState<RoomPanel | null>(null);
  const [openedStages, setOpenedStages] = useState<Set<RoomStage>>(() => new Set());
  const [openedPanels, setOpenedPanels] = useState<Set<RoomPanel>>(() => new Set(['voice']));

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

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <section className="w-full min-w-0 flex-1 space-y-4" aria-label="Room workspace">
        {stage === 'video' && (
          <RoomVideoStage
            roomId={roomId}
            video={video}
            isAdmin={isAdmin}
            onAddVideo={onAddVideo}
            onOpenQueue={openVideoQueue}
          />
        )}
        {openedStages.has('whiteboard') && (
          <div hidden={stage !== 'whiteboard'}>
            <Card className="overflow-hidden rounded-2xl">
              <CardHeader>
                <CardTitle className="text-base">Collaborative Whiteboard</CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-5">
                <Whiteboard roomId={roomId} />
              </CardContent>
            </Card>
          </div>
        )}
        {openedStages.has('chats') && (
          <div hidden={stage !== 'chats'} className="grid gap-4 md:grid-cols-2">
            <RoomChat roomId={roomId} />
            <AIChat roomId={roomId} />
          </div>
        )}
      </section>
      <aside className={cn('w-full space-y-4 lg:shrink-0', activePanel ? 'lg:w-80' : 'lg:w-14')}>
        <RoomToolsNavigation
          stage={stage}
          activePanel={activePanel}
          onStageChange={handleStageChange}
          onPanelToggle={handlePanelToggle}
        />
        <div className="space-y-4">
          <div hidden={activePanel !== 'voice'}>
            <VoiceChat roomId={roomId} />
          </div>
          {openedPanels.has('participants') && (
            <div hidden={activePanel !== 'participants'}>
              <ParticipantsPanel participants={participants} />
            </div>
          )}
          {openedPanels.has('queue') && (
            <div hidden={activePanel !== 'queue'}>
              <VideoQueue
                roomId={roomId}
                currentVideoId={video?.videoId ?? null}
                isAdmin={isAdmin}
              />
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
