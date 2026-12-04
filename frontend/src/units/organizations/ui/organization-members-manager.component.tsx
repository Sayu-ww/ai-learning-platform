import { useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/ui';
import { getOrganizationErrorMessage } from '../lib/get-organization-error-message.lib';
import { useOrganizationMembersQuery } from '../service/organizations.query';
import { OrganizationMemberRow } from './organization-member-row.component';

const ALL_BRANCHES = '__all_branches__';

interface Props {
  organizationId: string;
}

export function OrganizationMembersManager({ organizationId }: Props) {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState(ALL_BRANCHES);
  const membersQuery = useOrganizationMembersQuery(organizationId);
  const members = membersQuery.data ?? [];
  const branchNames = new Map<string, string>();
  for (const member of members) {
    if (member.branchId && member.branchName) branchNames.set(member.branchId, member.branchName);
  }
  const branches = Array.from(branchNames, ([value, label]) => ({ value, label })).sort(
    (left, right) => left.label.localeCompare(right.label, i18n.resolvedLanguage),
  );
  const activeBranchId =
    selectedBranchId === ALL_BRANCHES || branches.some(({ value }) => value === selectedBranchId)
      ? selectedBranchId
      : ALL_BRANCHES;
  const normalizedSearch = search.trim().toLocaleLowerCase(i18n.resolvedLanguage);
  const visibleMembers = members
    .filter((member) => activeBranchId === ALL_BRANCHES || member.branchId === activeBranchId)
    .filter((member) =>
      [member.email, member.displayName ?? ''].some((value) =>
        value.toLocaleLowerCase(i18n.resolvedLanguage).includes(normalizedSearch),
      ),
    )
    .sort((left, right) => {
      const branchOrder = (left.branchName ?? '').localeCompare(
        right.branchName ?? '',
        i18n.resolvedLanguage,
      );
      return branchOrder || left.email.localeCompare(right.email, i18n.resolvedLanguage);
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('organizations.members')}</CardTitle>
        <CardDescription>{t('organizations.memberDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="max-h-[36rem] space-y-3 overflow-y-auto pr-2">
        {!membersQuery.isLoading && !membersQuery.isError && members.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
            <div className="relative">
              <label htmlFor="organization-member-search" className="sr-only">
                {t('organizations.memberSearchLabel')}
              </label>
              <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
              <Input
                id="organization-member-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('organizations.memberSearchPlaceholder')}
                className="pl-10"
              />
            </div>
            <Select value={activeBranchId} onValueChange={setSelectedBranchId}>
              <SelectTrigger aria-label={t('organizations.filterMembersByBranch')}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_BRANCHES}>{t('organizations.allBranches')}</SelectItem>
                {branches.map((branch) => (
                  <SelectItem key={branch.value} value={branch.value}>
                    {branch.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {membersQuery.isLoading && (
          <p role="status" className="text-muted-foreground text-sm">
            {t('common.loading')}
          </p>
        )}
        {membersQuery.isError && (
          <p role="alert" className="text-destructive text-sm">
            {getOrganizationErrorMessage(
              membersQuery.error,
              'Could not load organization members.',
            )}
          </p>
        )}
        {visibleMembers.map((member) => (
          <OrganizationMemberRow key={member.id} organizationId={organizationId} member={member} />
        ))}
        {members.length === 0 && !membersQuery.isLoading && !membersQuery.isError && (
          <p className="text-muted-foreground text-sm">
            No members yet. Share a join code to invite learners.
          </p>
        )}
        {members.length > 0 && visibleMembers.length === 0 && (
          <p className="text-muted-foreground text-sm">{t('organizations.noMemberMatches')}</p>
        )}
      </CardContent>
    </Card>
  );
}
