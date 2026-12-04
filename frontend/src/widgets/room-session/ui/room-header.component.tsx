import { ArrowLeft, UserPlus, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@shared/ui';
import { useUpdateRoomMutation, type Room } from '@units/rooms';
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
  roomToolsNavigation: ReactNode;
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
  roomToolsNavigation,
}: Props) {
  const updateRoom = useUpdateRoomMutation();

  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="min-w-0">
        <Link
          to="/rooms"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="size-4" />
          All rooms
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="max-w-full truncate text-2xl font-semibold tracking-tight sm:text-3xl">
            {room.name}
          </h1>
          {roomToolsNavigation}
          <span className="bg-accent text-accent-foreground rounded-full px-3 py-1 text-xs font-medium">
            {role}
          </span>
          {isConnecting && (
            <span className="bg-muted text-muted-foreground inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs">
              <span className="inline-block size-2 animate-pulse rounded-full bg-current" />
              Connecting...
            </span>
          )}
          {!isConnecting && isConnected && (
            <span className="inline-flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-600 dark:text-green-400">
              <span className="inline-block size-2 rounded-full bg-current" />
              Connected
            </span>
          )}
        </div>
        {room.description && (
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
            {room.description}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground inline-flex items-center gap-2 text-sm">
          <Users className="size-4" />
          {participantCount} {participantCount === 1 ? 'participant' : 'participants'}
        </span>
        {isAdmin && (
          <Button type="button" variant="outline" onClick={onInvite} className="rounded-xl">
            <UserPlus className="mr-2 size-4" />
            Invite
          </Button>
        )}
        {role === 'owner' && (
          <label className="text-muted-foreground inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 text-xs">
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
