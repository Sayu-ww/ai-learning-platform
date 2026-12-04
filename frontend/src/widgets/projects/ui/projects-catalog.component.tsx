import { useState } from 'react';
import { FolderPlus, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '@shared/ui';
import { useProjectsQuery } from '@units/projects';
import { filterProjects } from '../lib/filter-projects.util';
import { CreateProjectDialog } from './create-project-dialog.component';
import { ProjectCard } from './project-card.component';
import { ProjectsCatalogHeader } from './projects-catalog-header.component';

export function ProjectsCatalog() {
  const { t } = useTranslation();
  const projectsQuery = useProjectsQuery();
  const [search, setSearch] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const projects = filterProjects(projectsQuery.data ?? [], search);

  return (
    <div className="space-y-6">
      <ProjectsCatalogHeader />

      <div className="relative max-w-xl">
        <label htmlFor="project-search" className="sr-only">
          {t('projectsPage.searchLabel')}
        </label>
        <Search className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" />
        <Input
          id="project-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('projectsPage.searchPlaceholder')}
          className="pl-10"
        />
      </div>

      {projectsQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('projectsPage.loadError')}
        </p>
      )}
      {projectsQuery.isLoading && (
        <p className="text-muted-foreground text-sm">{t('projectsPage.loading')}</p>
      )}

      <div className="grid max-h-[42rem] gap-4 overflow-y-auto pr-2 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="border-border bg-card hover:border-primary/50 hover:bg-accent/30 focus-visible:ring-ring flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-5 text-center outline-none transition-colors focus-visible:ring-2"
        >
          <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
            <FolderPlus className="size-5" />
          </span>
          <span className="font-semibold">{t('projectsPage.createTitle')}</span>
          <span className="text-muted-foreground text-sm">{t('projectsPage.createTileDescription')}</span>
        </button>
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      {!projectsQuery.isLoading && !projectsQuery.isError && !projectsQuery.data?.length && (
        <p className="text-muted-foreground text-sm">{t('projectsPage.empty')}</p>
      )}
      {!projectsQuery.isLoading &&
        !projectsQuery.isError &&
        Boolean(projectsQuery.data?.length) &&
        !projects.length && (
          <p className="text-muted-foreground text-sm">{t('projectsPage.noResults')}</p>
        )}

      <CreateProjectDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </div>
  );
}
