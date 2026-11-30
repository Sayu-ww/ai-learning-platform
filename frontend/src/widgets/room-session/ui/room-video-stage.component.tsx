import { Plus, Video } from 'lucide-react';
import { Button, Card, CardContent } from '@shared/ui';
import { VideoPlayer } from '@units/video-sync';
import type { RoomVideoResponse } from '@units/video-sync';

interface Props {
  roomId: string;
  video: RoomVideoResponse | null;
  isAdmin: boolean;
  onAddVideo: () => void;
  onOpenQueue: () => void;
}

export function RoomVideoStage({ roomId, video, isAdmin, onAddVideo, onOpenQueue }: Props) {
  if (!video) {
    return (
      <Card className="flex min-h-72 items-center justify-center rounded-2xl sm:min-h-96">
        <CardContent className="flex max-w-md flex-col items-center px-6 py-10 text-center">
          <span className="bg-accent text-accent-foreground grid size-14 place-items-center rounded-2xl">
            <Video className="size-6" />
          </span>
          <h2 className="mt-5 text-lg font-semibold">Bring a video to the room</h2>
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            Add a YouTube video and start learning with everyone here.
          </p>
          {isAdmin ? (
            <Button onClick={onAddVideo} className="mt-5 rounded-xl">
              <Plus className="mr-2 size-4" />
              Add a video
            </Button>
          ) : (
            <p className="text-muted-foreground mt-5 text-sm">
              A room moderator can add a shared video.
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden rounded-2xl">
      <CardContent className="p-3 sm:p-5">
        <VideoPlayer
          roomId={roomId}
          videoId={video.videoId}
          videoUrl={video.url}
          isAdmin={isAdmin}
          autoplay={video.autoplay}
          onChangeVideo={onAddVideo}
          onOpenQueue={onOpenQueue}
        />
      </CardContent>
    </Card>
  );
}
