import { ArrowRight, DoorOpen, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router';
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
      <Card className="hover:border-primary/40 hover:bg-accent/30 h-52 transition-colors">
        <CardContent className="flex h-full flex-col p-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={`/rooms/${room.id}`}
              className="bg-accent text-accent-foreground focus-visible:ring-ring grid size-9 place-items-center rounded-lg outline-none focus-visible:ring-2"
              aria-label={`Open ${room.name}`}
              title={`Open ${room.name}`}
            >
              <DoorOpen className="size-[18px]" />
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
            <h3 className="mt-3 truncate text-sm font-semibold">{room.name}</h3>
            <p className="text-muted-foreground mt-1 line-clamp-1 min-h-5 text-sm">
              {room.description || 'A shared space to learn and exchange ideas.'}
            </p>
          </Link>
          <div className="text-muted-foreground mt-auto flex items-center justify-between border-t pt-3 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" />
              {role}
            </span>
            <Link
              to={`/rooms/${room.id}`}
              className="text-primary inline-flex items-center gap-2 text-sm font-semibold"
            >
              Open
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:border-primary/40 hover:bg-accent/30 h-52 transition-colors">
      <CardContent className="flex h-full flex-col p-4">
        <span className="bg-muted text-muted-foreground grid size-9 place-items-center rounded-lg">
          <Users className="size-4" />
        </span>
        <h3 className="mt-3 truncate text-sm font-semibold">{room.name}</h3>
        <p className="text-muted-foreground mt-1 line-clamp-2 flex-1 text-sm leading-5">
          {room.description || 'Join this room and learn with the community.'}
        </p>
        <Button
          type="button"
          variant={isMember ? 'outline' : 'default'}
          disabled={isJoining}
          onClick={onJoin}
          className="mt-4 w-full"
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
