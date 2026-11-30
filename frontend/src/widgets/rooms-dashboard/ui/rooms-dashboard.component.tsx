import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useRoomsDashboard } from '../service/use-rooms-dashboard.hook';
import type { CreateRoomRequest, MyRoom } from '@units/rooms';
import { Button } from '@shared/ui';
import { CreateRoomDialog } from './create-room-dialog.component';
import { DeleteRoomDialog } from './delete-room-dialog.component';
import { MyRoomsSection } from './my-rooms-section.component';
import { PublicRoomsSection } from './public-rooms-section.component';
import { RoomInvitesSection } from './room-invites-section.component';

export function RoomsDashboard() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MyRoom | null>(null);
  const dashboard = useRoomsDashboard();

  const handleCreate = (room: CreateRoomRequest, onSuccess: () => void) => {
    dashboard.createRoomMutation.mutate(room, {
      onSuccess: () => {
        onSuccess();
        setCreateDialogOpen(false);
      },
    });
  };

  const handleJoin = (roomId: string, isMember: boolean, onOpen: () => void) => {
    if (isMember) {
      onOpen();
      return;
    }

    dashboard.joinRoomMutation.mutate(roomId, { onSuccess: onOpen });
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-primary text-sm font-medium">Learn together</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Study rooms</h1>
          <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-6">
            Join a group or create a space to learn with friends.
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} className="min-h-11 rounded-xl">
          <Plus className="mr-2 size-4" />
          Create a room
        </Button>
      </section>
      <RoomInvitesSection
        invites={dashboard.invites}
        isLoading={dashboard.loadingInvites}
        hasError={dashboard.invitesError}
        isUpdating={dashboard.acceptInvitePending || dashboard.rejectInvitePending}
        hasUpdateError={dashboard.acceptInviteError || dashboard.rejectInviteError}
        onAccept={dashboard.acceptInvite}
        onReject={dashboard.rejectInvite}
      />
      <MyRoomsSection
        rooms={dashboard.myRooms}
        isLoading={dashboard.loadingMyRooms}
        onCreate={() => setCreateDialogOpen(true)}
        onDelete={setDeleteTarget}
      />
      <PublicRoomsSection
        rooms={dashboard.publicRooms}
        myRooms={dashboard.myRooms}
        isLoading={dashboard.loadingPublicRooms}
        isJoining={(roomId) =>
          dashboard.joinRoomMutation.isPending && dashboard.joinRoomMutation.variables === roomId
        }
        hasJoinError={dashboard.joinRoomMutation.isError}
        onJoin={handleJoin}
      />
      <CreateRoomDialog
        open={createDialogOpen}
        isCreating={dashboard.createRoomMutation.isPending}
        hasError={dashboard.createRoomMutation.isError}
        onOpenChange={setCreateDialogOpen}
        onCreate={handleCreate}
      />
      <DeleteRoomDialog
        room={deleteTarget}
        isDeleting={dashboard.deleteRoomMutation.isPending}
        hasError={dashboard.deleteRoomMutation.isError}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onDelete={(roomId) =>
          dashboard.deleteRoomMutation.mutate(roomId, { onSuccess: () => setDeleteTarget(null) })
        }
      />
    </div>
  );
}
