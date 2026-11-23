import { Button, Dialog, DialogContent, DialogDescription, DialogTitle } from '@shared/ui';
import type { MyRoom } from '@units/rooms';

interface Props {
  room: MyRoom | null;
  isDeleting: boolean;
  hasError: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: (roomId: string) => void;
}

export function DeleteRoomDialog({ room, isDeleting, hasError, onOpenChange, onDelete }: Props) {
  return (
    <Dialog open={room !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="space-y-2 pr-8">
          <DialogTitle className="text-xl font-semibold">Delete this room?</DialogTitle>
          <DialogDescription>
            “{room?.name}” and its room data will be permanently removed.
          </DialogDescription>
        </div>
        {hasError && (
          <p role="alert" className="text-destructive text-sm">
            Could not delete the room. Make sure you are its owner and try again.
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!room || isDeleting}
            onClick={() => room && onDelete(room.id)}
          >
            {isDeleting ? 'Deleting...' : 'Delete room'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
