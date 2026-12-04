import { Check, X } from 'lucide-react';
import { Button, Card, CardContent } from '@shared/ui';
import type { RoomInvite } from '@units/rooms';

interface Props {
  invites: RoomInvite[];
  isLoading: boolean;
  hasError: boolean;
  isUpdating: boolean;
  hasUpdateError: boolean;
  onAccept: (inviteId: string) => void;
  onReject: (inviteId: string) => void;
}

export function RoomInvitesSection({
  invites,
  isLoading,
  hasError,
  isUpdating,
  hasUpdateError,
  onAccept,
  onReject,
}: Props) {
  if (!isLoading && !invites.length && !hasError) return null;

  return (
    <section aria-labelledby="room-invites-heading" className="space-y-4">
      <h2 id="room-invites-heading" className="text-lg font-semibold">
        Room invitations
      </h2>
      {hasError ? (
        <p role="alert" className="text-destructive text-sm">
          Could not load your room invitations. Please refresh the page.
        </p>
      ) : (
        <div className="grid max-h-80 gap-3 overflow-y-auto pr-2 md:grid-cols-2">
          {invites.map((invite) => (
            <Card key={invite.id} className="rounded-2xl">
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <h3 className="truncate font-semibold">{invite.room.name}</h3>
                  <p className="text-muted-foreground mt-1 text-sm">
                    You have been invited to join this room.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={isUpdating}
                    onClick={() => onAccept(invite.id)}
                  >
                    <Check className="mr-2 size-4" />
                    Accept
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isUpdating}
                    onClick={() => onReject(invite.id)}
                    aria-label={`Reject invitation to ${invite.room.name}`}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {hasUpdateError && (
        <p role="alert" className="text-destructive text-sm">
          Could not update your room invitations. Please try again.
        </p>
      )}
    </section>
  );
}
