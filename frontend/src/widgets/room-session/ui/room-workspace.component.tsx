import { lazy, Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import { AIChat } from '@units/ai-chat';
import { RoomChat } from '@units/room-chat';
import { VideoQueue } from '@units/video-sync';
import type { RoomParticipantDetails } from '@units/rooms';
import type { RoomVideoResponse } from '@units/video-sync';
import { VoiceChat } from '@units/voice-chat';
import { ParticipantsPanel } from './participants-panel.component';
import type { RoomPanel, RoomStage } from './room-tools-navigation.component';
import { RoomVideoStage } from './room-video-stage.component';

const Whiteboard = lazy(() =>
  import('@units/whiteboard').then(({ Whiteboard: WhiteboardEditor }) => ({
    default: WhiteboardEditor,
  })),
);
const RoomCodeEditor = lazy(() =>
  import('@units/code-editor').then(({ RoomCodeEditor: CodeEditor }) => ({ default: CodeEditor })),
);

interface Props {
  roomId: string;
  roomName: string;
  video: RoomVideoResponse | null;
  sharedCode: string;
  onSharedCodeChange: (code: string) => void;
  onCodeReady: () => void;
  isCodeReady: boolean;
  participants: RoomParticipantDetails[];
  isAdmin: boolean;
  onAddVideo: () => void;
  stage: RoomStage;
  activePanel: RoomPanel | null;
  openedStages: Set<RoomStage>;
  openedPanels: Set<RoomPanel>;
  onOpenVideoQueue: () => void;
}

export function RoomWorkspace({
  roomId,
  roomName,
  video,
  sharedCode,
  onSharedCodeChange,
  onCodeReady,
  isCodeReady,
  participants,
  isAdmin,
  onAddVideo,
  stage,
  activePanel,
  openedStages,
  openedPanels,
  onOpenVideoQueue,
}: Props) {

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <section className="w-full min-w-0 flex-1 space-y-4" aria-label="Room workspace">
        {stage === 'video' && (
          <RoomVideoStage
            roomId={roomId}
            video={video}
            isAdmin={isAdmin}
            onAddVideo={onAddVideo}
            onOpenQueue={onOpenVideoQueue}
          />
        )}
        {openedStages.has('whiteboard') && (
          <div hidden={stage !== 'whiteboard'}>
            <Card className="overflow-hidden rounded-2xl">
              <CardHeader>
                <CardTitle className="text-base">Collaborative Whiteboard</CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-5">
                <Suspense
                  fallback={
                    <div className="text-muted-foreground grid h-48 place-items-center text-sm">
                      Loading whiteboard...
                    </div>
                  }
                >
                  <Whiteboard roomId={roomId} />
                </Suspense>
              </CardContent>
            </Card>
          </div>
        )}
        {openedStages.has('code') && (
          <div hidden={stage !== 'code'}>
            <Suspense
              fallback={
                <div className="text-muted-foreground grid h-48 place-items-center text-sm">
                  Loading code editor...
                </div>
              }
            >
              <RoomCodeEditor
                key={roomId}
                roomId={roomId}
                onCodeChange={onSharedCodeChange}
                onReady={onCodeReady}
              />
            </Suspense>
          </div>
        )}
        {openedStages.has('chats') && (
          <div hidden={stage !== 'chats'} className="grid gap-4 md:grid-cols-2">
            <RoomChat roomId={roomId} />
            <AIChat
              key={roomId}
              roomId={roomId}
              roomName={roomName}
              video={video}
              sharedCode={sharedCode}
              isCodeReady={isCodeReady}
            />
          </div>
        )}
      </section>
      <aside className={activePanel ? 'w-full space-y-4 lg:w-80 lg:shrink-0' : 'hidden'}>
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
