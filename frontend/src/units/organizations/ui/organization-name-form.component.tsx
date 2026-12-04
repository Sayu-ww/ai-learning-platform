import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Input, Label } from '@shared/ui';
import { getOrganizationErrorMessage } from '../lib/get-organization-error-message.lib';
import { useOrganizationActions } from '../service/organizations.query';

interface Props {
  organizationId: string;
  name: string;
}

export function OrganizationNameForm({ organizationId, name: currentName }: Props) {
  const { t } = useTranslation();
  const [name, setName] = useState(currentName);
  const actions = useOrganizationActions();

  useEffect(() => setName(currentName), [currentName]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    actions.rename.mutate({ organizationId, name: name.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <div className="min-w-52 flex-1 space-y-2">
        <Label htmlFor="organization-edit-name">{t('organizations.organizationName')}</Label>
        <Input
          id="organization-edit-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={160}
          required
        />
      </div>
      <Button type="submit" variant="outline" disabled={!name.trim() || actions.rename.isPending}>
        {actions.rename.isPending ? t('common.saving') : t('organizations.saveName')}
      </Button>
      {actions.rename.isError && (
        <p role="alert" className="text-destructive w-full text-sm">
          {getOrganizationErrorMessage(actions.rename.error, 'Could not rename organization.')}
        </p>
      )}
    </form>
  );
}
