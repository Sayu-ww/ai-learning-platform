import { ArrowRight, DoorOpen, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Card, CardContent } from '@shared/ui';
import { cn } from '@shared/lib';
import type { MyRoom, Room } from '@units/rooms';

interface Props {
  room: Room | MyRoom;
  role?: MyRoom['userRole'];
  isMember?: boolean;
  isJoining?: boolean;
  onDelete?: () => void;
  onJoin?: () => void;
}

export function RoomCard({ room, role, isMember, isJoining, onDelete, onJoin }: Props) {
  if (role) {
    return (
      <Card className="hover:border-primary/40 hover:bg-accent/30 h-full rounded-2xl transition-colors">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <Link
              to={`/rooms/${room.id}`}
              className="bg-accent text-accent-foreground focus-visible:ring-ring grid size-11 place-items-center rounded-xl outline-none focus-visible:ring-2"
              aria-label={`Open ${room.name}`}
            >
              <DoorOpen className="size-5" />
            </Link>
            <div className="flex items-center gap-2">
              <RoomVisibility type={room.type} />
              {role === 'owner' && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${room.name}`}
                  title="Delete room"
                  onClick={onDelete}
                  className="text-muted-foreground hover:text-destructive size-8 rounded-lg"
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
          </div>
          <Link
            to={`/rooms/${room.id}`}
            className="focus-visible:ring-ring block rounded-md outline-none focus-visible:ring-2"
          >
            <h3 className="mt-5 truncate font-semibold">{room.name}</h3>
            <p className="text-muted-foreground mt-2 min-h-10 text-sm leading-5">
              {room.description || 'A shared space to learn and exchange ideas.'}
            </p>
          </Link>
          <div className="text-muted-foreground mt-5 flex items-center justify-between border-t pt-4 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" />
              {role}
            </span>
            <Link
              to={`/rooms/${room.id}`}
              className="text-primary inline-flex items-center gap-2 text-sm font-semibold"
            >
              Open room
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:border-primary/40 hover:bg-accent/30 h-full rounded-2xl transition-colors">
      <CardContent className="flex h-full flex-col p-5">
        <span className="bg-muted text-muted-foreground grid size-11 place-items-center rounded-xl">
          <Users className="size-5" />
        </span>
        <h3 className="mt-5 truncate font-semibold">{room.name}</h3>
        <p className="text-muted-foreground mt-2 flex-1 text-sm leading-5">
          {room.description || 'Join this room and learn with the community.'}
        </p>
        <Button
          type="button"
          variant={isMember ? 'outline' : 'default'}
          disabled={isJoining}
          onClick={onJoin}
          className="mt-5 w-full rounded-xl"
        >
          {isJoining ? 'Joining...' : isMember ? 'Open room' : 'Join room'}
          <ArrowRight className="ml-2 size-4" />
        </Button>
      </CardContent>
    </Card>
  );
}

function RoomVisibility({ type }: { type: Room['type'] }) {
  return (
    <span
      className={cn(
        'rounded-full px-3 py-1 text-xs font-medium',
        type === 'public'
          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          : 'bg-muted text-muted-foreground',
      )}
    >
      {type}
    </span>
  );
}
