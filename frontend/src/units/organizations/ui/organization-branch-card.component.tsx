import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@shared/ui';
import { ROOM_TOOL_OPTIONS, type RoomToolId } from '@units/room-tools';
import { useOrganizationActions } from '../service/organizations.query';
import type { OrganizationBranch } from '../type/organization.type';
import { OrganizationArchiveBranchAction } from './organization-archive-branch-action.component';
import { OrganizationJoinCodeManager } from './organization-join-code-manager.component';

interface Props {
  organizationId: string;
  branch: OrganizationBranch;
}

export function OrganizationBranchCard({ organizationId, branch }: Props) {
  const { t } = useTranslation();
  const [name, setName] = useState(branch.name);
  const actions = useOrganizationActions();

  const saveName = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    actions.updateBranch.mutate({
      organizationId,
      branchId: branch.id,
      input: { name: name.trim() },
    });
  };

  const toggleTool = (toolId: RoomToolId, enabled: boolean) => {
    const enabledTools = enabled
      ? [...new Set([...branch.enabledTools, toolId])]
      : branch.enabledTools.filter((id) => id !== toolId);
    actions.updateBranch.mutate({
      organizationId,
      branchId: branch.id,
      input: { enabledTools },
    });
  };

  const active = branch.archivedAt === null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-4">
          <span>{branch.name}</span>
          {!active && (
            <span className="text-muted-foreground text-xs">{t('organizations.archived')}</span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <form onSubmit={saveName} className="flex flex-wrap items-end gap-3">
          <div className="min-w-52 flex-1 space-y-2">
            <Label htmlFor={`branch-name-${branch.id}`}>{t('organizations.branchName')}</Label>
            <Input
              id={`branch-name-${branch.id}`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={160}
              disabled={!active}
              required
            />
          </div>
          <Button type="submit" variant="outline" disabled={!active || !name.trim()}>
            {t('organizations.saveName')}
          </Button>
        </form>

        <fieldset disabled={!active} className="space-y-3">
          <legend className="font-medium">{t('organizations.availableTools')}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {ROOM_TOOL_OPTIONS.map((tool) => (
              <label key={tool.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={branch.enabledTools.includes(tool.id)}
                  onChange={(event) => toggleTool(tool.id, event.target.checked)}
                />
                {t(`roomTools.${tool.id}`)}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={branch.joinRequiresApproval}
            onChange={(event) =>
              actions.updateBranch.mutate({
                organizationId,
                branchId: branch.id,
                input: { joinRequiresApproval: event.target.checked },
              })
            }
            disabled={!active}
          />
          {t('organizations.requireApproval')}
        </label>

        <OrganizationJoinCodeManager
          organizationId={organizationId}
          branchId={branch.id}
          enabled={active}
        />
        <div className="flex flex-wrap items-center gap-3">
          {active && (
            <OrganizationArchiveBranchAction organizationId={organizationId} branchId={branch.id} />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
