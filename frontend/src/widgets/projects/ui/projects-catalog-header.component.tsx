import { FolderKanban } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function ProjectsCatalogHeader() {
  const { t } = useTranslation();
  return (
    <header>
      <p className="text-primary text-sm font-medium">{t('projectsPage.eyebrow')}</p>
      <h1 className="mt-1 flex items-center gap-2 text-3xl font-semibold tracking-tight">
        <FolderKanban className="size-7" />
        {t('projectsPage.title')}
      </h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
        {t('projectsPage.description')}
      </p>
    </header>
  );
}
