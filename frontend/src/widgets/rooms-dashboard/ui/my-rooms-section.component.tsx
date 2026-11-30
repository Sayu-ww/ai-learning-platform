import { DoorOpen, Plus } from 'lucide-react';
import { Button, Card, CardContent } from '@shared/ui';
import type { MyRoom } from '@units/rooms';
import { RoomCard } from './room-card.component';

interface Props {
  rooms: MyRoom[];
  isLoading: boolean;
  onCreate: () => void;
  onDelete: (room: MyRoom) => void;
}

export function MyRoomsSection({ rooms, isLoading, onCreate, onDelete }: Props) {
  return (
    <section aria-labelledby="my-rooms-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 id="my-rooms-heading" className="text-lg font-semibold">
          Your rooms
        </h2>
        <span className="text-muted-foreground text-sm">{rooms.length} rooms</span>
      </div>
      {isLoading ? (
        <Card>
          <CardContent className="text-muted-foreground p-6 text-sm">
            Loading your rooms...
          </CardContent>
        </Card>
      ) : rooms.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              role={room.userRole}
              onDelete={() => onDelete(room)}
            />
          ))}
        </div>
      ) : (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center px-6 py-10 text-center">
            <span className="bg-accent text-accent-foreground grid size-12 place-items-center rounded-2xl">
              <DoorOpen className="size-5" />
            </span>
            <h3 className="mt-4 font-semibold">Your first room is waiting</h3>
            <p className="text-muted-foreground mt-2 max-w-sm text-sm leading-6">
              Create a private space for your group or start a public room for others to join.
            </p>
            <Button onClick={onCreate} variant="outline" className="mt-5 rounded-xl">
              <Plus className="mr-2 size-4" />
              Create a room
            </Button>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
