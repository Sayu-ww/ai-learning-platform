import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Input,
  Label,
} from '@shared/ui';
import type { CreateRoomRequest } from '@units/rooms';

interface Props {
  open: boolean;
  isCreating: boolean;
  hasError: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (room: CreateRoomRequest, onSuccess: () => void) => void;
}

export function CreateRoomDialog({ open, isCreating, hasError, onOpenChange, onCreate }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<CreateRoomRequest['type']>('private');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onCreate(
      { name: name.trim(), description: description.trim() || undefined, type, isPermanent: true },
      () => {
        setName('');
        setDescription('');
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="space-y-2 pr-8">
          <DialogTitle className="text-xl font-semibold">Create a study room</DialogTitle>
          <DialogDescription>
            Give your group a name and choose whether everyone can find it.
          </DialogDescription>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="room-name">Room name</Label>
            <Input
              id="room-name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="room-description">Description</Label>
            <Input
              id="room-description"
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="room-visibility">Visibility</Label>
            <select
              id="room-visibility"
              value={type}
              onChange={(event) => setType(event.target.value === 'public' ? 'public' : 'private')}
              className="border-input bg-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-2"
            >
              <option value="private">Private — invite-only</option>
              <option value="public">Public — discoverable by everyone</option>
            </select>
          </div>
          {hasError && (
            <p role="alert" className="text-destructive text-sm">
              Could not create the room. Please try again.
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? 'Creating...' : 'Create room'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
