import { lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@shared/lib';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import type { RoomParticipantDetails } from '@units/rooms';
import type { RoomVideoResponse } from '@units/video-sync';
import type { RoomPanel, RoomStage } from './room-tools-navigation.component';
import { RoomVideoStage } from './room-video-stage.component';
import type { RoomToolId } from '@units/room-tools';
import { RoomCommunicationPanel } from './room-communication-panel.component';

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
  onPanelToggle: (panel: RoomPanel) => void;
  roomToolsNavigation: ReactNode;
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
  onPanelToggle,
  roomToolsNavigation,
}: Props) {
  const { t } = useTranslation();
  const isSidePanelOpen =
    activePanel === 'room-chat' ||
    activePanel === 'ai-chat' ||
    activePanel === 'participants' ||
    activePanel === 'queue' ||
    activePanel === 'voice';
  const hasOpenedSidePanel = [...openedPanels].some((panel) =>
    ['room-chat', 'ai-chat', 'participants', 'queue', 'voice'].includes(panel),
  );
  const communicationPanel = hasOpenedSidePanel ? (
    <RoomCommunicationPanel
      roomId={roomId}
      roomName={roomName}
      branchId={branchId}
      video={video}
      sharedCode={sharedCode}
      isCodeReady={isCodeReady}
      activePanel={activePanel}
      openedPanels={openedPanels}
      onPanelToggle={onPanelToggle}
      participants={participants}
      currentVideoId={video?.videoId ?? null}
      enabledTools={enabledTools}
      isAdmin={isAdmin}
      canAccessQueue={enabledTools.includes('queue')}
      isVisible={isSidePanelOpen}
    />
  ) : null;

  return (
    <div className="flex flex-col items-stretch gap-4 xl:grid xl:h-[min(72dvh,42rem)] xl:min-h-[28rem] xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-stretch">
      <section
        className={cn(
          'flex min-w-0 flex-col items-stretch gap-3 xl:min-h-0 xl:flex-row xl:items-start',
          isSidePanelOpen ? 'xl:col-span-1' : 'xl:col-span-2',
        )}
        aria-label={t('roomSession.workspace')}
      >
        <div className="min-w-0 flex-1 space-y-4 xl:min-h-0">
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
              {roomDescription && !isSidePanelOpen && (
                <p className="text-muted-foreground max-w-2xl text-sm leading-6">
                  {roomDescription}
                </p>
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
        </div>
        {!isSidePanelOpen && (
          <div className="shrink-0 xl:sticky xl:top-4">{roomToolsNavigation}</div>
        )}
      </section>
      {communicationPanel}
    </div>
  );
}
