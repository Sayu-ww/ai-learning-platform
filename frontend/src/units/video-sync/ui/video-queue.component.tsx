import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ListVideo, SkipForward } from 'lucide-react';
import { useAuthStore } from '@units/auth';
import { socketService } from '@shared/service/socket';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import {
  useAdvanceVideoQueueMutation,
  useRemoveVideoFromQueueMutation,
} from '../service/mutation/video.mutation';
import { useRoomVideoQueueQuery, videoQueryKeys } from '../service/query/video.query';
import { VideoQueueItems } from './video-queue-items.component';
import { VideoQueueForm } from './video-queue-form.component';

interface Props {
  roomId: string;
  currentVideoId: string | null;
  isAdmin: boolean;
}

export default function VideoQueue({ roomId, currentVideoId, isAdmin }: Props) {
  const user = useAuthStore((state) => state.user);
  const queueQuery = useRoomVideoQueueQuery(roomId);
  const removeMutation = useRemoveVideoFromQueueMutation(roomId);
  const advanceMutation = useAdvanceVideoQueueMutation(roomId);
  const queue = queueQuery.data ?? [];
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;
    const onQueueUpdated = (event: { roomId: string }) => {
      if (event.roomId === roomId) {
        void queryClient.invalidateQueries({ queryKey: videoQueryKeys.roomQueue(roomId) });
      }
    };
    socket.on('room:video-queue-updated', onQueueUpdated);
    return () => {
      socket.off('room:video-queue-updated', onQueueUpdated);
    };
  }, [queryClient, roomId]);

  const handlePlayNext = () => {
    advanceMutation.mutate(currentVideoId);
  };

  return (
    <Card className="rounded-2xl">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ListVideo className="size-4" />
          Video queue
          <span className="text-muted-foreground text-sm font-normal">({queue.length})</span>
        </CardTitle>
        {isAdmin && queue.length > 0 && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={advanceMutation.isPending}
            onClick={handlePlayNext}
          >
            <SkipForward className="mr-1 size-4" />
            Play next
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <VideoQueueForm roomId={roomId} />
        {advanceMutation.isError && (
          <p role="alert" className="text-destructive text-xs">
            Could not play the next video.
          </p>
        )}
        {removeMutation.isError && (
          <p role="alert" className="text-destructive text-xs">
            Could not remove this video from the queue.
          </p>
        )}
        {advanceMutation.isSuccess && !advanceMutation.data.advanced && (
          <p role="status" className="text-muted-foreground text-xs">
            There are no queued videos to play.
          </p>
        )}
        {queueQuery.isError ? (
          <p role="alert" className="text-destructive text-sm">
            Could not load the video queue.
          </p>
        ) : queueQuery.isLoading ? (
          <p className="text-muted-foreground text-sm">Loading queue...</p>
        ) : queue.length === 0 ? (
          <p className="text-muted-foreground text-sm">The queue is empty.</p>
        ) : (
          <VideoQueueItems
            items={queue}
            userId={user?.id}
            isAdmin={isAdmin}
            isRemoving={removeMutation.isPending}
            onRemove={(itemId) => removeMutation.mutate(itemId)}
          />
        )}
      </CardContent>
    </Card>
  );
}
