import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, Input } from '@shared/ui';
import type { UserSearchResult } from '@units/users';

interface Props {
  open: boolean;
  search: string;
  candidates: UserSearchResult[];
  isSearching: boolean;
  hasSearchError: boolean;
  status: string;
  isInviting: boolean;
  hasInviteError: boolean;
  onOpenChange: (open: boolean) => void;
  onSearchChange: (value: string) => void;
  onInvite: (userId: string) => void;
}

export function InviteDialog({
  open,
  search,
  candidates,
  isSearching,
  hasSearchError,
  status,
  isInviting,
  hasInviteError,
  onOpenChange,
  onSearchChange,
  onInvite,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className="text-xl font-semibold">Invite someone</DialogTitle>
        <DialogDescription>Search by email and send an invitation to this room.</DialogDescription>
        <div className="space-y-4">
          <Input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by email"
            aria-label="Search users by email"
          />
          {search.trim().length < 3 && (
            <p className="text-muted-foreground text-sm">Enter at least 3 characters.</p>
          )}
          {isSearching && <p className="text-muted-foreground text-sm">Searching users...</p>}
          {hasSearchError && (
            <p role="alert" className="text-destructive text-sm">
              Could not search users. Please try again.
            </p>
          )}
          {search.trim().length >= 3 && !isSearching && !hasSearchError && (
            <div className="max-h-60 space-y-2 overflow-y-auto">
              {candidates.length ? (
                candidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    className="flex items-center justify-between gap-3 rounded-lg border p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {candidate.profile?.displayName || candidate.email}
                      </p>
                      <p className="text-muted-foreground truncate text-xs">{candidate.email}</p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      disabled={isInviting}
                      onClick={() => onInvite(candidate.id)}
                    >
                      Invite
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No eligible users found.</p>
              )}
            </div>
          )}
          {status && <p className="text-sm text-green-600">{status}</p>}
          {hasInviteError && (
            <p role="alert" className="text-destructive text-sm">
              Could not invite this user. They may already be a member or have a pending invite.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
