import { useState } from 'react';
import type { FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Card, CardContent } from '@shared/ui';
import {
  useCreateProjectMutation,
  useDeleteProjectMutation,
  useProjectQuery,
  useProjectsQuery,
} from '@units/projects';
import { ProjectAddItemForm } from './ProjectAddItemForm';
import { CreateProjectForm } from './CreateProjectForm';
import { ProjectItemsList } from './ProjectItemsList';

export function ProjectWorkspace() {
  const projectsQuery = useProjectsQuery();
  const createProject = useCreateProjectMutation();
  const deleteProject = useDeleteProjectMutation();
  const [selectedId, setSelectedId] = useState('');
  const [name, setName] = useState('');
  const projects = projectsQuery.data ?? [];
  const projectId = projects.some((project) => project.id === selectedId)
    ? selectedId
    : projects[0]?.id;
  const projectQuery = useProjectQuery(projectId);

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const projectName = name.trim();
    if (!projectName) return;
    createProject.mutate(
      { name: projectName },
      {
        onSuccess: (project) => {
          setSelectedId(project.id);
          setName('');
        },
      },
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(15rem,0.7fr)_minmax(0,1.5fr)]">
      <section className="space-y-4">
        <CreateProjectForm
          name={name}
          isCreating={createProject.isPending}
          hasError={createProject.isError}
          onNameChange={setName}
          onSubmit={handleCreate}
        />
        {projectsQuery.isError && (
          <p role="alert" className="text-destructive text-sm">
            Could not load projects.
          </p>
        )}
        <div className="space-y-2">
          {projects.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => setSelectedId(project.id)}
              className={`w-full rounded-xl border p-3 text-left text-sm transition-colors ${project.id === projectId ? 'bg-accent border-primary/30' : 'hover:bg-muted'}`}
            >
              <span className="block truncate font-medium">{project.name}</span>
              <span className="text-muted-foreground text-xs">
                {new Date(project.updatedAt).toLocaleDateString()}
              </span>
            </button>
          ))}
          {!projectsQuery.isLoading && !projects.length && (
            <Card className="rounded-2xl">
              <CardContent className="text-muted-foreground p-5 text-sm">
                Create a project to group your learning materials.
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <section className="space-y-4">
        {projectQuery.isLoading && (
          <p className="text-muted-foreground text-sm">Loading project...</p>
        )}
        {projectQuery.isError && (
          <p role="alert" className="text-destructive text-sm">
            Could not load this project.
          </p>
        )}
        {projectQuery.data && (
          <>
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">{projectQuery.data.name}</h2>
                <p className="text-muted-foreground mt-1 text-sm">
                  Private workspace for notes, files, chats, and courses.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Delete project"
                disabled={deleteProject.isPending}
                onClick={() =>
                  deleteProject.mutate(projectQuery.data.id, {
                    onSuccess: () => setSelectedId(''),
                  })
                }
              >
                <Trash2 className="text-destructive size-4" />
              </Button>
            </header>
            {deleteProject.isError && (
              <p role="alert" className="text-destructive text-sm">
                Could not delete the project.
              </p>
            )}
            <ProjectAddItemForm projectId={projectQuery.data.id} />
            <ProjectItemsList projectId={projectQuery.data.id} items={projectQuery.data.items} />
          </>
        )}
      </section>
    </div>
  );
}
