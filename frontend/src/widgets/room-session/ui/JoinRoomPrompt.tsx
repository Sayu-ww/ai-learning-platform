import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Card, CardContent } from '@shared/ui';
import type { Room } from '@units/rooms';

interface Props {
  room: Room;
  isJoining: boolean;
  hasJoinError: boolean;
  onJoin: () => void;
}

export function JoinRoomPrompt({ room, isJoining, hasJoinError, onJoin }: Props) {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        to="/rooms"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" />
        All rooms
      </Link>
      <Card className="rounded-2xl">
        <CardContent className="flex flex-col items-start gap-4 p-6 sm:p-8">
          <div>
            <span className="bg-accent text-accent-foreground rounded-full px-3 py-1 text-xs font-medium capitalize">
              {room.type} room
            </span>
            <h1 className="mt-4 text-2xl font-semibold">{room.name}</h1>
            {room.description && (
              <p className="text-muted-foreground mt-2 text-sm leading-6">{room.description}</p>
            )}
          </div>
          <p className="text-muted-foreground text-sm">
            {room.type === 'public'
              ? 'Join this room to watch videos and take part in the chat.'
              : 'This room is private. Ask a room member for an invitation to join.'}
          </p>
          {hasJoinError && (
            <p role="alert" className="text-destructive text-sm">
              Could not join this room. It may have become private or unavailable.
            </p>
          )}
          {room.type === 'public' && (
            <Button type="button" disabled={isJoining} onClick={onJoin} className="rounded-xl">
              {isJoining ? 'Joining...' : 'Join room'}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
