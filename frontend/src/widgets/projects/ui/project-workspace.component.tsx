import { ArrowLeft, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@shared/ui';
import { useDeleteProjectMutation, useProjectQuery } from '@units/projects';
import { ProjectItemsList } from './project-items-list.component';

interface Props {
  projectId: string | undefined;
}

export function ProjectWorkspace({ projectId }: Props) {
  const navigate = useNavigate();
  const projectQuery = useProjectQuery(projectId);
  const deleteProject = useDeleteProjectMutation();

  if (!projectId) {
    return <p role="alert">Project not found.</p>;
  }

  if (projectQuery.isLoading) {
    return <p className="text-muted-foreground text-sm">Loading project...</p>;
  }

  if (projectQuery.isError || !projectQuery.data) {
    return (
      <div className="space-y-4">
        <p role="alert" className="text-destructive text-sm">
          Could not load this project.
        </p>
        <Button variant="outline" onClick={() => void projectQuery.refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const project = projectQuery.data;

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <Link
            to="/projects"
            className="text-muted-foreground hover:text-foreground mb-3 inline-flex items-center gap-2 text-sm"
          >
            <ArrowLeft className="size-4" />
            All projects
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight">{project.name}</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
            {project.description || 'Private workspace for notes, files, chats, and courses.'}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Delete project"
          title="Delete project"
          disabled={deleteProject.isPending}
          onClick={() =>
            deleteProject.mutate(project.id, {
              onSuccess: () => navigate('/projects'),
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
      <ProjectItemsList projectId={project.id} items={project.items} />
    </div>
  );
}
