import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@shared/ui';
import { getOrganizationErrorMessage } from '../lib/get-organization-error-message.lib';
import { useBranchJoinCodesQuery, useOrganizationActions } from '../service/organizations.query';
import type { JoinCodeResult } from '../type/organization.type';

interface Props {
  organizationId: string;
  branchId: string;
  enabled: boolean;
}

export function OrganizationJoinCodeManager({ organizationId, branchId, enabled }: Props) {
  const { t } = useTranslation();
  const [joinCode, setJoinCode] = useState<JoinCodeResult | null>(null);
  const actions = useOrganizationActions();
  const codesQuery = useBranchJoinCodesQuery(organizationId, branchId);

  const createCode = () => {
    actions.createJoinCode.mutate(
      { organizationId, branchId, input: { expiresInDays: 30, maxUses: 50 } },
      { onSuccess: setJoinCode },
    );
  };

  const revokeCode = (codeId: string) => {
    actions.revokeJoinCode.mutate(
      { organizationId, branchId, codeId },
      { onSuccess: () => setJoinCode((current) => (current?.id === codeId ? null : current)) },
    );
  };

  const listedCodes = codesQuery.data?.filter((code) => code.id !== joinCode?.id) ?? [];

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={createCode}
          disabled={!enabled || actions.createJoinCode.isPending}
        >
          {actions.createJoinCode.isPending
            ? t('organizations.creatingCode')
            : t('organizations.createCode')}
        </Button>
      </div>
      {joinCode && (
        <div className="bg-muted flex flex-wrap items-center justify-between gap-3 rounded-xl p-3">
          <div>
            <p className="text-xs">
              {t('organizations.shareCodeOnce', {
                date: new Date(joinCode.expiresAt).toLocaleDateString(),
              })}
            </p>
            <p role="status" className="font-mono text-sm font-semibold">
              {joinCode.code}
            </p>
          </div>
          <Button type="button" variant="outline" onClick={() => revokeCode(joinCode.id)}>
            {t('organizations.revokeCode')}
          </Button>
        </div>
      )}
      {codesQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          {getOrganizationErrorMessage(codesQuery.error, 'Could not load join codes.')}
        </p>
      )}
      {listedCodes.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">{t('organizations.previousCodes')}</h3>
          <div className="max-h-52 space-y-2 overflow-y-auto pr-2">
            {listedCodes.map((code) => {
              const expired = new Date(code.expiresAt).getTime() <= Date.now();
              const limitReached = code.usedCount >= code.maxUses;
              const unavailable = code.revokedAt !== null || expired || limitReached;
              return (
                <div
                  key={code.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-sm"
                >
                  <div>
                    <p className="font-medium">
                      {t('organizations.uses', { used: code.usedCount, max: code.maxUses })}
                      {code.requiresApproval ? t('organizations.approvalRequired') : ''}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {t('organizations.expires', {
                        date: new Date(code.expiresAt).toLocaleDateString(),
                      })}
                      {code.revokedAt
                        ? t('organizations.revoked')
                        : expired
                          ? t('organizations.expired')
                          : limitReached
                            ? t('organizations.limitReached')
                            : ''}
                    </p>
                  </div>
                  {!unavailable && enabled && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => revokeCode(code.id)}
                    >
                      {t('organizations.revoke')}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
