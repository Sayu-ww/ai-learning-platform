import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Input, Label } from '@shared/ui';
import { getOrganizationErrorMessage } from '../lib/get-organization-error-message.lib';
import { useOrganizationActions } from '../service/organizations.query';
import type { OrganizationSpace } from '../type/organization.type';
import { OrganizationBranchCard } from './organization-branch-card.component';

interface Props {
  organizationId: string;
  spaces: OrganizationSpace[];
}

export function OrganizationBranchManager({ organizationId, spaces }: Props) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const actions = useOrganizationActions();
  const branches = spaces.flatMap((space) =>
    space.type === 'organization' && space.organization.id === organizationId && space.branch
      ? [space.branch]
      : [],
  );
  const uniqueBranches = [...new Map(branches.map((branch) => [branch.id, branch])).values()];

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    actions.createBranch.mutate(
      { organizationId, input: { name: name.trim() } },
      { onSuccess: () => setName('') },
    );
  };

  return (
    <section className="space-y-4">
      <header>
        <h2 className="text-xl font-semibold">{t('organizations.branches')}</h2>
        <p className="text-muted-foreground mt-1 text-sm">{t('organizations.branchPolicy')}</p>
      </header>
      <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-3">
        <div className="min-w-52 flex-1 space-y-2">
          <Label htmlFor="new-branch-name">{t('organizations.newBranch')}</Label>
          <Input
            id="new-branch-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={160}
            required
          />
        </div>
        <Button type="submit" disabled={!name.trim() || actions.createBranch.isPending}>
          {actions.createBranch.isPending
            ? t('organizations.creatingBranch')
            : t('organizations.addBranch')}
        </Button>
      </form>
      {actions.createBranch.isError && (
        <p role="alert" className="text-destructive text-sm">
          {getOrganizationErrorMessage(actions.createBranch.error, 'Could not create branch.')}
        </p>
      )}
      <div className="grid max-h-168 gap-4 overflow-y-auto pr-2 xl:grid-cols-2">
        {uniqueBranches.map((branch) => (
          <OrganizationBranchCard key={branch.id} organizationId={organizationId} branch={branch} />
        ))}
      </div>
    </section>
  );
}
