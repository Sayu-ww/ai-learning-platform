import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, Input } from '@shared/ui';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className="text-xl font-semibold">{t('roomSession.inviteTitle')}</DialogTitle>
        <DialogDescription>{t('roomSession.inviteDescription')}</DialogDescription>
        <div className="space-y-4">
          <Input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t('roomSession.searchByEmail')}
            aria-label={t('roomSession.searchUsers')}
          />
          {search.trim().length < 3 && (
            <p className="text-muted-foreground text-sm">{t('roomSession.minimumSearchLength')}</p>
          )}
          {isSearching && <p className="text-muted-foreground text-sm">{t('roomSession.searchingUsers')}</p>}
          {hasSearchError && (
            <p role="alert" className="text-destructive text-sm">
              {t('roomSession.searchUsersError')}
            </p>
          )}
          {search.trim().length >= 3 && !isSearching && !hasSearchError && (
            <div className="max-h-52 space-y-2 overflow-y-auto pr-2">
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
                      {t('roomSession.inviteButton')}
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">{t('roomSession.noEligibleUsers')}</p>
              )}
            </div>
          )}
          {status && <p className="text-sm text-green-600">{status}</p>}
          {hasInviteError && (
            <p role="alert" className="text-destructive text-sm">
              {t('roomSession.inviteError')}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
