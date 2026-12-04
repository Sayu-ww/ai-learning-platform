import { AIChat } from '@units/ai-chat';
import { RoomChat } from '@units/room-chat';
import type { RoomVideoResponse } from '@units/video-sync';
import { ManagedAIRoomControls } from './managed-ai-controls.component';

interface Props {
  roomId: string;
  roomName: string;
  branchId: string | null;
  video: RoomVideoResponse | null;
  sharedCode: string;
  isCodeReady: boolean;
}

export function RoomChatStage({
  roomId,
  roomName,
  branchId,
  video,
  sharedCode,
  isCodeReady,
}: Props) {
  return (
    <div className="space-y-3">
      {branchId && <ManagedAIRoomControls roomId={roomId} />}
      <div className="grid gap-4 md:grid-cols-2">
        <RoomChat roomId={roomId} />
        <AIChat
          key={roomId}
          roomId={roomId}
          roomName={roomName}
          video={video}
          sharedCode={sharedCode}
          isCodeReady={isCodeReady}
          managed={Boolean(branchId)}
        />
      </div>
    </div>
  );
}
