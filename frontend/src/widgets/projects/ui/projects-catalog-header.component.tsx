import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input, PageHeader } from '@shared/ui';

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
}

export function ProjectsCatalogHeader({ search, onSearchChange }: Props) {
  const { t } = useTranslation();
  return (
    <PageHeader
      eyebrow={t('projectsPage.eyebrow')}
      title={t('projectsPage.title')}
      description={t('projectsPage.description')}
      actions={
        <div className="relative w-full sm:max-w-sm">
          <label htmlFor="project-search" className="sr-only">
            {t('projectsPage.searchLabel')}
          </label>
          <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
          <Input
            id="project-search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t('projectsPage.searchPlaceholder')}
            className="pl-10"
          />
        </div>
      }
    />
  );
}
