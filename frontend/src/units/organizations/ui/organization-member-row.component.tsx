import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/ui';
import { useOrganizationActions } from '../service/organizations.query';
import type { OrganizationMember } from '../type/organization.type';
import { OrganizationMemberConfirmationDialog } from './organization-member-confirmation-dialog.component';

interface Props {
  organizationId: string;
  member: OrganizationMember;
}

export function OrganizationMemberRow({ organizationId, member }: Props) {
  const { t } = useTranslation();
  const [confirmation, setConfirmation] = useState<'remove' | 'promote' | null>(null);
  const actions = useOrganizationActions();
  const isAdministrator = member.membershipType === 'administrator';
  const isPending = member.status === 'pending';

  const confirmAction = () => {
    const options = { onSuccess: () => setConfirmation(null) };
    if (confirmation === 'promote') {
      actions.promoteMember.mutate({ organizationId, membershipId: member.id }, options);
    }
    if (confirmation === 'remove') {
      actions.removeMember.mutate({ organizationId, membershipId: member.id }, options);
    }
  };

  return (
    <article className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{member.displayName || member.email}</p>
        {member.displayName && (
          <p className="text-muted-foreground truncate text-sm">{member.email}</p>
        )}
        <p className="text-muted-foreground mt-1 text-xs">
          {member.branchName ?? t('organizations.allBranches')} ·{' '}
          {isPending ? t('organizations.approvalPending') : t(`organizations.${member.role}`)}
        </p>
      </div>
      {member.membershipType === 'branch' && !isPending && (
        <Select
          value={member.role}
          onValueChange={(role) => {
            if (role !== 'teacher' && role !== 'student') return;
            actions.updateMemberRole.mutate({
              organizationId,
              membershipId: member.id,
              role,
            });
          }}
        >
          <SelectTrigger
            aria-label={t('organizations.roleForMember', { email: member.email })}
            className="w-40"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="student">{t('organizations.student')}</SelectItem>
            <SelectItem value="teacher">{t('organizations.teacher')}</SelectItem>
          </SelectContent>
        </Select>
      )}
      {isPending && (
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() =>
              actions.reviewMembership.mutate({
                organizationId,
                membershipId: member.id,
                approved: true,
              })
            }
          >
            {t('organizations.approve')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              actions.reviewMembership.mutate({
                organizationId,
                membershipId: member.id,
                approved: false,
              })
            }
          >
            {t('organizations.reject')}
          </Button>
        </div>
      )}
      {!isAdministrator && !isPending && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setConfirmation('promote')}
        >
          {t('organizations.makeAdministrator')}
        </Button>
      )}
      <Button type="button" size="sm" variant="outline" onClick={() => setConfirmation('remove')}>
        {t('organizations.remove')}
      </Button>
      <OrganizationMemberConfirmationDialog
        open={confirmation !== null}
        title={
          confirmation === 'promote'
            ? t('organizations.confirmPromoteTitle')
            : t('organizations.confirmRemoveTitle')
        }
        description={
          confirmation === 'promote'
            ? t('organizations.confirmPromoteDescription')
            : isAdministrator
              ? t('organizations.confirmRemoveAdministrator')
              : t('organizations.confirmRemoveMember')
        }
        isPending={actions.promoteMember.isPending || actions.removeMember.isPending}
        error={actions.promoteMember.error || actions.removeMember.error}
        onOpenChange={(open) => !open && setConfirmation(null)}
        onConfirm={confirmAction}
      />
    </article>
  );
}
