import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@shared/ui';
import { getOrganizationErrorMessage } from '../lib/get-organization-error-message.lib';
import { useOrganizationSpacesQuery } from '../service/organizations.query';
import type { OrganizationSpace } from '../type/organization.type';
import { OrganizationBranchManager } from './organization-branch-manager.component';
import { OrganizationCreationForm } from './organization-creation-form.component';
import { OrganizationList } from './organization-list.component';
import { OrganizationMembersManager } from './organization-members-manager.component';
import { OrganizationNameForm } from './organization-name-form.component';
import { OrganizationAISettings } from './organization-ai-settings.component';
import { OrganizationJoinCard } from './organization-join-card.component';

export function OrganizationManagement() {
  const { t } = useTranslation();
  const [selectedOrganizationId, setSelectedOrganizationId] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [search, setSearch] = useState('');
  const spacesQuery = useOrganizationSpacesQuery();
  const adminSpaces =
    spacesQuery.data?.filter(
      (space): space is OrganizationSpace =>
        space.type === 'organization' && space.role === 'admin',
    ) ?? [];
  const organizations = [
    ...new Map(adminSpaces.map((space) => [space.organization.id, space.organization])).values(),
  ];
  const normalizedSearch = search.trim().toLowerCase();
  const filteredOrganizations = organizations.filter((organization) =>
    organization.name.toLowerCase().includes(normalizedSearch),
  );
  const selectedOrganization =
    filteredOrganizations.find((organization) => organization.id === selectedOrganizationId) ??
    filteredOrganizations[0];

  return (
    <div className="space-y-8">
      <header>
        <p className="text-primary text-sm font-medium">{t('organizations.pageEyebrow')}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          {t('organizations.pageTitle')}
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">{t('organizations.pageDescription')}</p>
      </header>

      {spacesQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          {getOrganizationErrorMessage(spacesQuery.error, 'Could not load organizations.')}
        </p>
      )}
      {spacesQuery.isLoading && (
        <p role="status" className="text-muted-foreground text-sm">
          {t('organizations.loading')}
        </p>
      )}
      <OrganizationList
        organizations={filteredOrganizations}
        hasOrganizations={organizations.length > 0}
        selectedId={selectedOrganization?.id}
        search={search}
        onSearchChange={setSearch}
        onCreate={() => setIsCreateOpen(true)}
        onJoin={() => setIsJoinOpen(true)}
        onSelect={setSelectedOrganizationId}
      />
      {selectedOrganization && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>{t('organizations.companySettings')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {selectedOrganization && (
                <>
                  <OrganizationNameForm
                    organizationId={selectedOrganization.id}
                    name={selectedOrganization.name}
                  />
                  <OrganizationAISettings organizationId={selectedOrganization.id} />
                </>
              )}
            </CardContent>
          </Card>
          {selectedOrganization && (
            <>
              <OrganizationBranchManager
                organizationId={selectedOrganization.id}
                spaces={adminSpaces}
              />
              <OrganizationMembersManager organizationId={selectedOrganization.id} />
            </>
          )}
        </>
      )}
      {!spacesQuery.isLoading && !spacesQuery.isError && organizations.length === 0 && (
        <p className="text-muted-foreground text-sm">{t('organizations.empty')}</p>
      )}
      <OrganizationCreationForm open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      <Dialog open={isJoinOpen} onOpenChange={setIsJoinOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogTitle className="sr-only">{t('organizations.joinTitle')}</DialogTitle>
          <DialogDescription className="sr-only">
            {t('organizations.joinDescription')}
          </DialogDescription>
          <OrganizationJoinCard />
        </DialogContent>
      </Dialog>
    </div>
  );
}
