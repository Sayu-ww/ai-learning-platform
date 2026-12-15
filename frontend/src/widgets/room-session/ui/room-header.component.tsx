import { Button } from '@shared/ui';
import { useUpdateRoomMutation, type Room } from '@units/rooms';
import { ArrowLeft, UserPlus, Users } from 'lucide-react';
import { Link } from 'react-router';
import { RoomActionsMenu } from './room-actions-menu.component';

interface Props {
  room: Room;
  role: string;
  participantCount: number;
  isAdmin: boolean;
  isConnecting: boolean;
  isConnected: boolean;
  isLeaving: boolean;
  onInvite: () => void;
  onLeave: () => void;
}

export function RoomHeader({
  room,
  role,
  participantCount,
  isAdmin,
  isConnecting,
  isConnected,
  isLeaving,
  onInvite,
  onLeave,
}: Props) {
  const updateRoom = useUpdateRoomMutation();

  return (
    <header className="flex flex-col justify-between gap-3 border-b pb-4 sm:flex-row sm:items-center">
      <div className="min-w-0">
        <Link
          to="/rooms"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="size-4" />
          All rooms
        </Link>
        <div className=" flex flex-wrap items-center gap-3">
          <h1 className="max-w-full truncate text-2xl font-semibold tracking-tight sm:text-3xl">
            {room.name}
          </h1>
          <span className="bg-accent text-accent-foreground rounded-md px-2 py-1 text-xs font-medium">
            {role}
          </span>
          {isConnecting && (
            <span className="bg-muted text-muted-foreground inline-flex items-center gap-2 rounded-md px-2 py-1 text-xs">
              <span className="bg-warning inline-block size-2 rounded-full" />
              Connecting...
            </span>
          )}
          {!isConnecting && isConnected && (
            <span className="text-success inline-flex items-center gap-2 rounded-md bg-success/10 px-2 py-1 text-xs">
              <span className="bg-success inline-block size-2 rounded-full" />
              Connected
            </span>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        <span className="text-muted-foreground inline-flex items-center gap-2 text-xs">
          <Users className="size-4" />
          {participantCount} {participantCount === 1 ? 'participant' : 'participants'}
        </span>
        {isAdmin && (
          <Button type="button" variant="outline" onClick={onInvite}>
            <UserPlus className="mr-2 size-4" />
            Invite
          </Button>
        )}
        {role === 'owner' && (
          <label className="text-muted-foreground inline-flex min-h-9 items-center gap-2 rounded-md border px-3 text-xs">
            <input
              type="checkbox"
              checked={room.allowGuests ?? false}
              disabled={updateRoom.isPending}
              onChange={(event) =>
                updateRoom.mutate({
                  roomId: room.id,
                  data: { allowGuests: event.target.checked },
                })
              }
            />
            Allow guests
          </label>
        )}
        {role !== 'owner' && (
          <RoomActionsMenu roomName={room.name} isLeaving={isLeaving} onLeave={onLeave} />
        )}
      </div>
      {updateRoom.isError && (
        <p role="alert" className="text-destructive text-xs">
          Could not update guest access.
        </p>
      )}
    </header>
  );
}
