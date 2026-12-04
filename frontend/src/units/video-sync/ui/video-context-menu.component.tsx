import { ListVideo, MoreHorizontal } from 'lucide-react';
import { Button } from '@shared/ui';

interface Props {
  isOpen: boolean;
  isAdmin: boolean;
  queueEnabled: boolean;
  onOpenChange: (open: boolean) => void;
  onChangeVideo: () => void;
  onOpenQueue: () => void;
  onSaveVideo: () => void;
}

export function VideoContextMenu({
  isOpen,
  isAdmin,
  queueEnabled,
  onOpenChange,
  onChangeVideo,
  onOpenQueue,
  onSaveVideo,
}: Props) {
  return (
    <>
      <Button
        type="button"
        size="icon"
        variant="secondary"
        aria-label="Video actions"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => onOpenChange(!isOpen)}
        className="absolute right-3 top-3 z-20 opacity-100 shadow sm:opacity-0 sm:focus-visible:opacity-100 sm:group-hover:opacity-100"
      >
        <MoreHorizontal className="size-4" />
      </Button>
      {isOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-10 cursor-default"
            aria-label="Close video actions"
            onClick={() => onOpenChange(false)}
          />
          <div
            role="menu"
            aria-label="Video actions"
            className="bg-popover text-popover-foreground absolute right-3 top-14 z-20 min-w-48 rounded-xl border p-1.5 shadow-lg"
          >
            {isAdmin && (
              <button
                type="button"
                role="menuitem"
                className="hover:bg-accent w-full rounded-lg px-3 py-2 text-left text-sm"
                onClick={() => {
                  onOpenChange(false);
                  onChangeVideo();
                }}
              >
                Change current video
              </button>
            )}
            {queueEnabled && (
              <button
                type="button"
                role="menuitem"
                className="hover:bg-accent flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm"
                onClick={() => {
                  onOpenChange(false);
                  onOpenQueue();
                }}
              >
                <ListVideo className="size-4" />
                Open video queue
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              className="hover:bg-accent w-full rounded-lg px-3 py-2 text-left text-sm"
              onClick={() => {
                onOpenChange(false);
                onSaveVideo();
              }}
            >
              Save current video to project
            </button>
          </div>
        </>
      )}
    </>
  );
}
