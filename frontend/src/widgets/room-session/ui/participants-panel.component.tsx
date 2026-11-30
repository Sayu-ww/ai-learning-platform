import { Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import type { RoomParticipantDetails } from '@units/rooms';

interface Props {
  participants: RoomParticipantDetails[];
}

export function ParticipantsPanel({ participants }: Props) {
  return (
    <Card className="rounded-2xl">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-base">People in this room</CardTitle>
        <Users className="text-muted-foreground size-4" />
      </CardHeader>
      <CardContent className="space-y-2">
        {participants.length ? (
          participants.map((participant) => {
            const name = participant.user.profile?.displayName || participant.user.email;
            return (
              <div
                key={participant.id}
                className="hover:bg-muted/70 flex items-center gap-3 rounded-xl px-2 py-2 transition-colors"
              >
                <span className="bg-accent text-accent-foreground grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold">
                  {name.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{name}</span>
                  <span className="text-muted-foreground block text-xs capitalize">
                    {participant.role}
                  </span>
                </span>
              </div>
            );
          })
        ) : (
          <p className="text-muted-foreground py-3 text-sm">No participants yet.</p>
        )}
      </CardContent>
    </Card>
  );
}
