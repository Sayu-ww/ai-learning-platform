import { DoorOpen, Plus } from 'lucide-react';
import { Button, Card, CardContent } from '@shared/ui';
import type { MyRoom } from '@units/rooms';
import { RoomCard } from './room-card.component';

interface Props {
  rooms: MyRoom[];
  isLoading: boolean;
  canCreate: boolean;
  searchTerm: string;
  onCreate: () => void;
  onDelete: (room: MyRoom) => void;
}

export function MyRoomsSection({
  rooms,
  isLoading,
  canCreate,
  searchTerm,
  onCreate,
  onDelete,
}: Props) {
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
      ) : rooms.length || canCreate ? (
        <div className="grid max-h-[42rem] gap-4 overflow-y-auto pr-2 md:grid-cols-2 xl:grid-cols-3">
          {canCreate && (
            <button
              type="button"
              onClick={onCreate}
              className="border-border bg-card hover:border-primary/50 hover:bg-accent/30 focus-visible:ring-ring flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-5 text-center outline-none transition-colors focus-visible:ring-2"
            >
              <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
                <Plus className="size-5" />
              </span>
              <span className="font-semibold">Create a study room</span>
              <span className="text-muted-foreground text-sm">Start learning together</span>
            </button>
          )}
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              role={room.userRole}
              onDelete={() => onDelete(room)}
            />
          ))}
          {searchTerm.trim() && !rooms.length && (
            <p className="text-muted-foreground self-center text-sm">No matching rooms.</p>
          )}
        </div>
      ) : (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center px-6 py-10 text-center">
            <span className="bg-accent text-accent-foreground grid size-12 place-items-center rounded-2xl">
              <DoorOpen className="size-5" />
            </span>
            <h3 className="mt-4 font-semibold">
              {searchTerm.trim()
                ? 'No rooms match your search'
                : canCreate
                  ? 'Your first room is waiting'
                  : 'No rooms in this branch yet'}
            </h3>
            <p className="text-muted-foreground mt-2 max-w-sm text-sm leading-6">
              {searchTerm.trim()
                ? 'Try another room name or description.'
                : canCreate
                  ? 'Create a private space for your group or start a public room for others to join.'
                  : 'Ask a teacher to create a learning room for this branch.'}
            </p>
            {canCreate && (
              <Button onClick={onCreate} variant="outline" className="mt-5 rounded-xl">
                <Plus className="mr-2 size-4" />
                Create a room
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </section>
  );
}
