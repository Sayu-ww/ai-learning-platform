import { Trash2 } from 'lucide-react';
import { Button } from '@shared/ui';
import type { RoomVideoQueueItem } from '../type/video.type';

interface Props {
  items: RoomVideoQueueItem[];
  userId: string | undefined;
  isAdmin: boolean;
  isRemoving: boolean;
  onRemove: (itemId: string) => void;
}

export function VideoQueueItems({ items, userId, isAdmin, isRemoving, onRemove }: Props) {
  return (
    <ol className="max-h-48 space-y-2 overflow-y-auto pr-2">
      {items.map((item, index) => (
        <li key={item.id} className="bg-muted/40 flex items-center gap-3 rounded-xl p-3">
          <span className="text-muted-foreground w-5 text-sm">{index + 1}</span>
          <a
            href={item.videoUrl}
            target="_blank"
            rel="noreferrer"
            className="min-w-0 flex-1 truncate text-sm font-medium hover:underline"
          >
            YouTube video · {item.videoId}
          </a>
          {(isAdmin || item.addedBy === userId) && (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={`Remove video ${item.videoId} from queue`}
              disabled={isRemoving}
              onClick={() => onRemove(item.id)}
            >
              <Trash2 className="size-4" />
            </Button>
          )}
        </li>
      ))}
    </ol>
  );
}
