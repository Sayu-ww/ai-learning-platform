import { Building2, KeyRound, Plus, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '@shared/ui';

interface OrganizationSummary {
  id: string;
  name: string;
}

interface Props {
  organizations: OrganizationSummary[];
  hasOrganizations: boolean;
  selectedId: string | undefined;
  search: string;
  onSearchChange: (value: string) => void;
  onCreate: () => void;
  onJoin: () => void;
  onSelect: (organizationId: string) => void;
}

export function OrganizationList({
  organizations,
  hasOrganizations,
  selectedId,
  search,
  onSearchChange,
  onCreate,
  onJoin,
  onSelect,
}: Props) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      {hasOrganizations && (
        <div className="relative max-w-xl">
          <label htmlFor="organization-search" className="sr-only">
            {t('organizations.search')}
          </label>
          <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
          <Input
            id="organization-search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t('organizations.search')}
            className="pl-10"
          />
        </div>
      )}
      <div className="grid max-h-[42rem] gap-4 overflow-y-auto pr-2 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={onCreate}
          className="border-border bg-card hover:border-primary/50 hover:bg-accent/30 focus-visible:ring-ring flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-5 text-center outline-none transition-colors focus-visible:ring-2"
        >
          <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
            <Plus className="size-5" />
          </span>
          <span className="font-semibold">{t('organizations.create')}</span>
          <span className="text-muted-foreground text-sm">
            {t('organizations.createTileDescription')}
          </span>
        </button>
        <button
          type="button"
          onClick={onJoin}
          className="border-border bg-card hover:border-primary/50 hover:bg-accent/30 focus-visible:ring-ring flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-5 text-center outline-none transition-colors focus-visible:ring-2"
        >
          <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
            <KeyRound className="size-5" />
          </span>
          <span className="font-semibold">{t('organizations.joinTitle')}</span>
          <span className="text-muted-foreground text-sm">
            {t('organizations.joinTileDescription')}
          </span>
        </button>
        {organizations.map((organization) => (
          <button
            key={organization.id}
            type="button"
            aria-pressed={selectedId === organization.id}
            onClick={() => onSelect(organization.id)}
            className={`bg-card hover:border-primary/40 hover:bg-accent/30 focus-visible:ring-ring flex min-h-44 flex-col items-start gap-3 rounded-2xl border p-5 text-left outline-none transition-colors focus-visible:ring-2 ${
              selectedId === organization.id ? 'border-primary/50 bg-accent/30' : 'border-border'
            }`}
          >
            <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
              <Building2 className="size-5" />
            </span>
            <span className="line-clamp-2 font-semibold">{organization.name}</span>
            <span className="text-muted-foreground text-sm">{t('organizations.pageTitle')}</span>
          </button>
        ))}
        {!organizations.length && hasOrganizations && (
          <p className="text-muted-foreground col-span-full text-sm">
            {t('organizations.noSearchResults')}
          </p>
        )}
      </div>
    </div>
  );
}
