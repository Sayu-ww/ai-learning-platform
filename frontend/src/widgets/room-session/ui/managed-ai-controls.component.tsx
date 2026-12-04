import { Settings2 } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@shared/ui';
import {
  useManagedAIRoomAccessQuery,
  useUpdateRoomAIParticipantMutation,
  useUpdateRoomAISettingsMutation,
} from '@units/ai-chat';
import { useRoomParticipantsQuery } from '@units/rooms';

interface Props {
  roomId: string;
}

export function ManagedAIRoomControls({ roomId }: Props) {
  const accessQuery = useManagedAIRoomAccessQuery(roomId);
  const participantsQuery = useRoomParticipantsQuery(roomId, Boolean(accessQuery.data?.canManage));
  const updateRoom = useUpdateRoomAISettingsMutation(roomId);
  const updateParticipant = useUpdateRoomAIParticipantMutation(roomId);
  const access = accessQuery.data;

  if (accessQuery.isError) {
    return (
      <p role="alert" className="text-destructive text-right text-sm">
        Could not load room AI controls.
      </p>
    );
  }
  if (!access?.canManage) return null;

  const eligibleParticipants =
    participantsQuery.data?.filter((participant) =>
      access.eligibleUserIds.includes(participant.userId),
    ) ?? [];
  const error = updateRoom.error ?? updateParticipant.error;

  return (
    <div className="flex justify-end">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Settings2 className="mr-2 size-4" />
            AI controls
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Room AI access</DialogTitle>
            <DialogDescription>
              Control the assistant for everyone or disable it for individual learners.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <label className="flex items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                checked={access.enabled}
                disabled={updateRoom.isPending}
                onChange={(event) => updateRoom.mutate(event.target.checked)}
              />
              Enable AI for this room
            </label>
            {participantsQuery.isLoading ? (
              <p role="status" className="text-muted-foreground text-sm">
                Loading room learners...
              </p>
            ) : participantsQuery.isError ? (
              <p role="alert" className="text-destructive text-sm">
                Could not load room learners.
              </p>
            ) : eligibleParticipants.length > 0 ? (
              <div className="space-y-3">
                <h3 className="text-sm font-medium">Learner access</h3>
                {eligibleParticipants.map((participant) => {
                  const enabled = !access.blockedUserIds.includes(participant.userId);
                  return (
                    <label
                      key={participant.userId}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="truncate">
                        {participant.user.profile?.displayName || participant.user.email}
                      </span>
                      <input
                        type="checkbox"
                        checked={enabled}
                        disabled={!access.enabled || updateParticipant.isPending}
                        onChange={(event) =>
                          updateParticipant.mutate({
                            userId: participant.userId,
                            enabled: event.target.checked,
                          })
                        }
                      />
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">
                No learners are currently in this room.
              </p>
            )}
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error instanceof Error ? error.message : 'Could not update room AI access.'}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
