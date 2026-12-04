import { useState } from 'react';
import { SaveToProjectDialog } from '@units/projects';
import { useVideoPlayer } from '../service/use-video-player.hook';
import { VideoControls } from './video-controls.component';
import { VideoContextMenu } from './video-context-menu.component';

interface Props {
  roomId: string;
  videoId: string;
  videoUrl: string;
  isAdmin: boolean;
  queueEnabled: boolean;
  autoplay?: boolean;
  onChangeVideo: () => void;
  onOpenQueue: () => void;
}

export default function VideoPlayer({
  roomId,
  videoId,
  videoUrl,
  isAdmin,
  queueEnabled,
  autoplay,
  onChangeVideo,
  onOpenQueue,
}: Props) {
  const player = useVideoPlayer({ roomId, videoId, isAdmin, autoplay });
  const [contextMenuOpen, setContextMenuOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);

  return (
    <div className="flex flex-col space-y-4">
      <div
        className="group relative aspect-video w-full bg-black"
        onContextMenu={(event) => {
          event.preventDefault();
          setContextMenuOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setContextMenuOpen(false);
        }}
      >
        <div ref={player.containerRef} className="h-full w-full" />
        <VideoContextMenu
          isOpen={contextMenuOpen}
          isAdmin={isAdmin}
          queueEnabled={queueEnabled}
          onOpenChange={setContextMenuOpen}
          onChangeVideo={onChangeVideo}
          onOpenQueue={onOpenQueue}
          onSaveVideo={() => setSaveDialogOpen(true)}
        />
      </div>
      {saveDialogOpen && (
        <SaveToProjectDialog
          open={saveDialogOpen}
          onOpenChange={setSaveDialogOpen}
          item={{ type: 'video', roomId, videoUrl, title: 'Room video' }}
        />
      )}
      {player.progressError && (
        <p role="status" className="text-muted-foreground text-xs">
          Saved playback progress is unavailable.
        </p>
      )}
      <VideoControls
        isAdmin={isAdmin}
        isReady={player.isReady}
        isSynchronized={player.isSynchronized}
        onGather={player.handleGatherAll}
        onPause={player.handlePauseAll}
        onDisableSync={player.handleDisableSync}
      />
    </div>
  );
}
