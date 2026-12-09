import { showToast } from '@shared/service/notifications/toast.service';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from '@shared/ui';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getOrganizationErrorMessage } from '../lib/get-organization-error-message.lib';
import { useOrganizationWorkspaceStore } from '../service/organization-workspace.store';
import { useOrganizationActions } from '../service/organizations.query';

export function OrganizationJoinCard() {
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const actions = useOrganizationActions();
  const setActiveSpaceId = useOrganizationWorkspaceStore((state) => state.setActiveSpaceId);

  const handlePreview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    actions.previewJoin.mutate(code.trim().toUpperCase());
  };

  const handleJoin = () => {
    actions.join.mutate(code.trim().toUpperCase(), {
      onSuccess: (result) => {
        if (result.status === 'active') setActiveSpaceId(result.branch.id);
        showToast(
          result.status === 'active'
            ? 'notifications.organizationJoined'
            : 'notifications.joinWaiting',
          'success',
          { organization: result.organization.name, branch: result.branch.name },
        );
      },
    });
  };

  const previewError = actions.previewJoin.isError
    ? getOrganizationErrorMessage(
        actions.previewJoin.error,
        t('organizations.previewErrorFallback'),
      )
    : '';
  const joinError = actions.join.isError
    ? getOrganizationErrorMessage(actions.join.error, t('organizations.joinErrorFallback'))
    : '';
  const preview = actions.previewJoin.data;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('organizations.joinTitle')}</CardTitle>
        <CardDescription>{t('organizations.joinDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-muted-foreground text-sm">
          {t('organizations.joinPersonal')}{' '}
          <Link
            to="/dashboard"
            onClick={() => setActiveSpaceId('personal')}
            className="text-foreground underline underline-offset-4"
          >
            {t('organizations.continueWithoutCode')}
          </Link>
        </p>
        <form onSubmit={handlePreview} className="space-y-3">
          <Label htmlFor="organization-code">{t('organizations.codeLabel')}</Label>
          <div className="flex gap-2 space-y-2">
            <Input
              id="organization-code"
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
                actions.previewJoin.reset();
                actions.join.reset();
              }}
              autoComplete="off"
              maxLength={32}
              required
            />
            <Button type="submit" disabled={!code.trim() || actions.previewJoin.isPending}>
              {actions.previewJoin.isPending
                ? t('organizations.checkingCode')
                : t('organizations.checkCode')}
            </Button>
          </div>
        </form>

        {preview && (
          <div className="bg-muted/50 space-y-3 rounded-xl border p-4">
            <div>
              <p className="font-medium">{preview.organization.name}</p>
              <p className="text-muted-foreground text-sm">{preview.branch.name}</p>
            </div>
            <p className="text-muted-foreground text-sm">
              {t('organizations.studentNotice')}
              {preview.requiresApproval ? t('organizations.approvalNotice') : ''}
            </p>
            <Button type="button" onClick={handleJoin} disabled={actions.join.isPending}>
              {actions.join.isPending ? t('organizations.joining') : t('organizations.joinButton')}
            </Button>
          </div>
        )}

        {(previewError || joinError) && (
          <p role="alert" className="text-destructive text-sm">
            {joinError || previewError}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
