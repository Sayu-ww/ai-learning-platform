import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import type { RoomParticipantDetails } from '@units/rooms';
import type { RoomVideoResponse } from '@units/video-sync';
import type { RoomPanel, RoomStage } from './room-tools-navigation.component';
import { RoomVideoStage } from './room-video-stage.component';
import type { RoomToolId } from '@units/room-tools';
import { RoomWorkspacePanels } from './room-workspace-panels.component';
import { RoomChatStage } from './room-chat-stage.component';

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
  roomDescription: string | null;
  branchId: string | null;
  video: RoomVideoResponse | null;
  sharedCode: string;
  onSharedCodeChange: (code: string) => void;
  onCodeReady: () => void;
  isCodeReady: boolean;
  participants: RoomParticipantDetails[];
  isAdmin: boolean;
  onAddVideo: () => void;
  stage: RoomStage;
  enabledTools: RoomToolId[];
  activePanel: RoomPanel | null;
  openedStages: Set<RoomStage>;
  openedPanels: Set<RoomPanel>;
  onOpenVideoQueue: () => void;
}

export function RoomWorkspace({
  roomId,
  roomName,
  roomDescription,
  branchId,
  video,
  sharedCode,
  onSharedCodeChange,
  onCodeReady,
  isCodeReady,
  participants,
  isAdmin,
  onAddVideo,
  stage,
  enabledTools,
  activePanel,
  openedStages,
  openedPanels,
  onOpenVideoQueue,
}: Props) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <section className="w-full min-w-0 flex-1 space-y-4" aria-label={t('roomSession.workspace')}>
        {stage === 'video' && enabledTools.includes('video') && (
          <>
            <RoomVideoStage
              roomId={roomId}
              video={video}
              isAdmin={isAdmin}
              queueEnabled={enabledTools.includes('queue')}
              onAddVideo={onAddVideo}
              onOpenQueue={onOpenVideoQueue}
            />
            {roomDescription && (
              <p className="text-muted-foreground max-w-2xl text-sm leading-6">{roomDescription}</p>
            )}
          </>
        )}
        {openedStages.has('whiteboard') && (
          <div hidden={stage !== 'whiteboard'}>
            <Card className="overflow-hidden rounded-2xl">
              <CardHeader>
                <CardTitle className="text-base">{t('roomSession.whiteboard')}</CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-5">
                <Suspense
                  fallback={
                    <div className="text-muted-foreground grid h-48 place-items-center text-sm">
                      {t('roomSession.loadingWhiteboard')}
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
                  {t('roomSession.loadingCodeEditor')}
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
          <div hidden={stage !== 'chats'}>
            <RoomChatStage
              roomId={roomId}
              roomName={roomName}
              branchId={branchId}
              video={video}
              sharedCode={sharedCode}
              isCodeReady={isCodeReady}
            />
          </div>
        )}
      </section>
      <RoomWorkspacePanels
        roomId={roomId}
        videoId={video?.videoId ?? null}
        participants={participants}
        isAdmin={isAdmin}
        activePanel={activePanel}
        openedPanels={openedPanels}
      />
    </div>
  );
}
