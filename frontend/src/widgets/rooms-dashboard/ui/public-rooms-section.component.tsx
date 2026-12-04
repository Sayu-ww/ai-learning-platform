import { useNavigate } from 'react-router';
import { Card, CardContent } from '@shared/ui';
import type { MyRoom, Room } from '@units/rooms';
import { RoomCard } from './room-card.component';

interface Props {
  rooms: Room[];
  myRooms: MyRoom[];
  isLoading: boolean;
  searchTerm: string;
  isJoining: (roomId: string) => boolean;
  hasJoinError: boolean;
  onJoin: (roomId: string, isMember: boolean, onOpen: () => void) => void;
}

export function PublicRoomsSection({
  rooms,
  myRooms,
  isLoading,
  searchTerm,
  isJoining,
  hasJoinError,
  onJoin,
}: Props) {
  const navigate = useNavigate();

  return (
    <section aria-labelledby="public-rooms-heading" className="space-y-4">
      <div>
        <h2 id="public-rooms-heading" className="text-lg font-semibold">
          Discover public rooms
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Open spaces where you can meet other learners.
        </p>
      </div>
      {isLoading ? (
        <Card>
          <CardContent className="text-muted-foreground p-6 text-sm">
            Looking for public rooms...
          </CardContent>
        </Card>
      ) : rooms.length ? (
        <div className="grid max-h-[42rem] gap-4 overflow-y-auto pr-2 md:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => {
            const isMember = myRooms.some((myRoom) => myRoom.id === room.id);
            return (
              <RoomCard
                key={room.id}
                room={room}
                isMember={isMember}
                isJoining={isJoining(room.id)}
                onJoin={() => onJoin(room.id, isMember, () => navigate(`/rooms/${room.id}`))}
              />
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="text-muted-foreground p-6 text-sm">
            {searchTerm.trim()
              ? 'No public rooms match your search.'
              : 'There are no public rooms yet. Create one and invite others to join.'}
          </CardContent>
        </Card>
      )}
      {hasJoinError && (
        <p role="alert" className="text-destructive text-sm">
          Could not join this room. It may have become private or unavailable.
        </p>
      )}
    </section>
  );
}
