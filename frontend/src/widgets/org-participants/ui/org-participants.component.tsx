import { useActiveLearningSpace, useBranchParticipantsQuery } from '@units/organizations';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@shared/ui';

export function OrgParticipants() {
  const { t } = useTranslation();
  const { activeSpace, isLoading: isLoadingSpace } = useActiveLearningSpace();
  const isOrganization = activeSpace?.type === 'organization';
  const branchId = isOrganization ? activeSpace.branch?.id : undefined;
  const branchName = isOrganization ? activeSpace.branch?.name : undefined;
  const participantsQuery = useBranchParticipantsQuery(branchId);

  if (isLoadingSpace) {
    return <p role="status" className="text-muted-foreground text-sm">{t('participants.loadingOrganization')}</p>;
  }
  if (!isOrganization || !branchId || !branchName) {
    return (
      <Card>
        <CardContent className="text-muted-foreground p-6 text-sm">
          {t('participants.selectBranch')}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-primary text-sm font-medium">{activeSpace.organization.name}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{t('participants.title')}</h1>
        <p className="text-muted-foreground mt-2 text-sm">{branchName}</p>
      </header>
      {participantsQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('participants.loadError')}
        </p>
      )}
      {participantsQuery.isLoading ? (
        <p role="status" className="text-muted-foreground text-sm">{t('participants.loading')}</p>
      ) : (
        <div className="max-h-56 space-y-3 overflow-y-auto pr-2">
          {(participantsQuery.data ?? []).map((participant) => (
            <Card key={participant.userId} className="rounded-2xl">
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {participant.displayName || (participant.isGuest ? t('navigation.guestLearner') : participant.email)}
                  </p>
                  {!participant.isGuest && (
                    <p className="text-muted-foreground truncate text-sm">{participant.email}</p>
                  )}
                </div>
                <span className="text-muted-foreground rounded-full border px-3 py-1 text-xs capitalize">
                  {participant.isGuest ? t('participants.guest') : t(`organizations.${participant.role}`)}
                </span>
              </CardContent>
            </Card>
          ))}
          {participantsQuery.data?.length === 0 && (
            <Card>
              <CardContent className="text-muted-foreground p-6 text-center text-sm">
                {t('participants.empty')}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
