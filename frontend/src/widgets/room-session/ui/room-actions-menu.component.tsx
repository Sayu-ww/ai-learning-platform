import { useRef, useState } from 'react';
import { LogOut, MoreHorizontal } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@shared/ui';

interface Props {
  roomName: string;
  isLeaving: boolean;
  onLeave: () => void;
}

export function RoomActionsMenu({ roomName, isLeaving, onLeave }: Props) {
  const [confirmLeave, setConfirmLeave] = useState(false);
  const menuRef = useRef<HTMLDetailsElement>(null);

  const requestLeave = () => {
    if (menuRef.current) menuRef.current.open = false;
    setConfirmLeave(true);
  };

  return (
    <>
      <details ref={menuRef} className="relative">
        <summary
          aria-label="More room actions"
          className="hover:bg-muted focus-visible:ring-ring inline-flex size-10 cursor-pointer list-none items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2"
        >
          <MoreHorizontal className="size-4" aria-hidden="true" />
        </summary>
        <div className="bg-popover text-popover-foreground absolute right-0 top-full z-30 mt-2 min-w-48 rounded-xl border p-1.5 shadow-xl">
          <Button
            type="button"
            variant="ghost"
            disabled={isLeaving}
            onClick={requestLeave}
            className="w-full justify-start gap-2"
          >
            <LogOut className="size-4" />
            Leave room
          </Button>
        </div>
      </details>
      <Dialog open={confirmLeave} onOpenChange={setConfirmLeave}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave this room?</DialogTitle>
            <DialogDescription>
              You will leave <strong>{roomName}</strong>. You may need an invitation or a public
              room link to join again.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setConfirmLeave(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isLeaving}
              onClick={() => {
                setConfirmLeave(false);
                onLeave();
              }}
            >
              {isLeaving ? 'Leaving...' : 'Leave room'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
