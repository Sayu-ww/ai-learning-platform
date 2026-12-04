import { useState } from 'react';
import { useRoomsDashboard } from '../service/use-rooms-dashboard.hook';
import type { CreateRoomRequest, MyRoom } from '@units/rooms';
import { useActiveLearningSpace } from '@units/organizations';
import { RoomsDashboardHeader } from './rooms-dashboard-header.component';
import { CreateRoomDialog } from './create-room-dialog.component';
import { DeleteRoomDialog } from './delete-room-dialog.component';
import { MyRoomsSection } from './my-rooms-section.component';
import { PublicRoomsSection } from './public-rooms-section.component';
import { RoomInvitesSection } from './room-invites-section.component';

export function RoomsDashboard() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MyRoom | null>(null);
  const [search, setSearch] = useState('');
  const dashboard = useRoomsDashboard();
  const { activeSpace, isLoading: isLoadingSpaces } = useActiveLearningSpace();
  const isOrganizationSpace = activeSpace?.type === 'organization';
  const branchId = isOrganizationSpace ? activeSpace.branch?.id : undefined;
  const canCreateRoom =
    !isLoadingSpaces &&
    (!isOrganizationSpace ||
      Boolean(branchId && (activeSpace.role === 'admin' || activeSpace.role === 'teacher')));
  const normalizedSearch = search.trim().toLowerCase();
  const matchesSearch = (room: { name: string; description?: string }) =>
    `${room.name} ${room.description ?? ''}`.toLowerCase().includes(normalizedSearch);
  const belongsToActiveSpace = (room: { branchId?: string | null }) =>
    isOrganizationSpace ? Boolean(branchId && room.branchId === branchId) : !room.branchId;
  const myRooms = dashboard.myRooms.filter(
    (room) => belongsToActiveSpace(room) && matchesSearch(room),
  );
  const invites = dashboard.invites.filter(
    (invite) => belongsToActiveSpace(invite.room) && matchesSearch(invite.room),
  );
  const publicRooms = dashboard.publicRooms.filter((room) => !room.branchId && matchesSearch(room));
  const hasSearchResults = myRooms.length > 0 || invites.length > 0 || publicRooms.length > 0;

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
      <RoomsDashboardHeader search={search} onSearchChange={setSearch} />
      {search.trim() && !hasSearchResults && (
        <p role="status" className="text-muted-foreground text-sm">
          No study rooms match your search.
        </p>
      )}
      <RoomInvitesSection
        invites={invites}
        isLoading={dashboard.loadingInvites}
        hasError={dashboard.invitesError}
        isUpdating={dashboard.acceptInvitePending || dashboard.rejectInvitePending}
        hasUpdateError={dashboard.acceptInviteError || dashboard.rejectInviteError}
        onAccept={dashboard.acceptInvite}
        onReject={dashboard.rejectInvite}
      />
      <MyRoomsSection
        rooms={myRooms}
        isLoading={dashboard.loadingMyRooms}
        canCreate={canCreateRoom}
        searchTerm={search}
        onCreate={() => setCreateDialogOpen(true)}
        onDelete={setDeleteTarget}
      />
      {!isOrganizationSpace && (
        <PublicRoomsSection
          rooms={publicRooms}
          myRooms={myRooms}
          searchTerm={search}
          isLoading={dashboard.loadingPublicRooms}
          isJoining={(roomId) =>
            dashboard.joinRoomMutation.isPending && dashboard.joinRoomMutation.variables === roomId
          }
          hasJoinError={dashboard.joinRoomMutation.isError}
          onJoin={handleJoin}
        />
      )}
      <CreateRoomDialog
        open={createDialogOpen}
        isCreating={dashboard.createRoomMutation.isPending}
        hasError={dashboard.createRoomMutation.isError}
        branchId={branchId}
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
