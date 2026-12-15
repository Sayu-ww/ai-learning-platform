import { useState } from 'react';
import { FolderPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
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
    <div className="space-y-8">
      <ProjectsCatalogHeader search={search} onSearchChange={setSearch} />

      {projectsQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('projectsPage.loadError')}
        </p>
      )}
      {projectsQuery.isLoading && (
        <p className="text-muted-foreground text-sm">{t('projectsPage.loading')}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="border-border bg-card hover:border-primary/50 hover:bg-accent/30 focus-visible:ring-ring flex h-52 flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-4 text-center outline-none transition-colors focus-visible:ring-2"
        >
          <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
            <FolderPlus className="size-5" />
          </span>
          <span className="font-semibold">{t('projectsPage.createTitle')}</span>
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
