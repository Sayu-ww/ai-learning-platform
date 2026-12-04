import { AddVideoDialog } from './add-video-dialog.component';
import { InviteDialog } from './invite-dialog.component';
import type { useRoomSession } from '../service/use-room-session.hook';

interface Props {
  session: ReturnType<typeof useRoomSession>;
}

export function RoomSessionDialogs({ session }: Props) {
  return (
    <>
      <AddVideoDialog
        open={session.videoDialogOpen}
        videoUrl={session.videoUrl}
        videoError={session.videoError}
        isSaving={session.videoSaving}
        hasSaveError={session.videoSaveError}
        onOpenChange={(open) => {
          session.setVideoDialogOpen(open);
          if (!open) session.setVideoError(null);
        }}
        onVideoUrlChange={(value) => {
          session.setVideoUrl(value);
          session.setVideoError(null);
          session.resetVideoMutation();
        }}
        onSubmit={session.handleVideoSubmit}
      />
      <InviteDialog
        open={session.inviteDialogOpen}
        search={session.userSearch}
        candidates={session.inviteCandidates}
        isSearching={session.searchingUsers}
        hasSearchError={session.userSearchError}
        status={session.inviteStatus}
        isInviting={session.invitePending}
        hasInviteError={session.inviteError}
        onOpenChange={session.handleInviteDialogChange}
        onSearchChange={session.setUserSearch}
        onInvite={session.handleInvite}
      />
    </>
  );
}
