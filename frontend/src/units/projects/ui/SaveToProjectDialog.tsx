import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@shared/ui';
import {
  useCreateProjectMutation,
  useProjectsQuery,
  useSaveToProjectMutation,
} from '../service/projects-query';
import type { AddProjectItemInput } from '../type/project.types';

interface Props {
  open: boolean;
  item: AddProjectItemInput;
  onOpenChange: (open: boolean) => void;
}

export function SaveToProjectDialog({ open, item, onOpenChange }: Props) {
  const projectsQuery = useProjectsQuery();
  const save = useSaveToProjectMutation();
  const createProject = useCreateProjectMutation();
  const [selectedId, setSelectedId] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const projects = projectsQuery.data ?? [];
  const projectId = projects.some((project) => project.id === selectedId)
    ? selectedId
    : (projects[0]?.id ?? '');

  const handleSave = () => {
    if (!projectId) return;
    save.mutate({ projectId, item }, { onSuccess: () => onOpenChange(false) });
  };

  const handleCreateAndSave = () => {
    const name = newProjectName.trim();
    if (!name) return;
    createProject.mutate(
      { name },
      {
        onSuccess: (project) => {
          setSelectedId(project.id);
          save.mutate({ projectId: project.id, item }, { onSuccess: () => onOpenChange(false) });
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save to project</DialogTitle>
          <DialogDescription>Choose a private project for this material.</DialogDescription>
        </DialogHeader>
        {projectsQuery.isLoading && (
          <p className="text-muted-foreground text-sm">Loading projects...</p>
        )}
        {projectsQuery.isError && (
          <p role="alert" className="text-destructive text-sm">
            Could not load projects.
          </p>
        )}
        {!projectsQuery.isLoading && projects.length > 0 && (
          <select
            aria-label="Choose project"
            value={projectId}
            onChange={(event) => setSelectedId(event.target.value)}
            className="bg-background h-11 w-full rounded-xl border px-3 text-sm"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        )}
        {!projectsQuery.isLoading && !projectsQuery.isError && !projects.length && (
          <div className="space-y-3">
            <input
              aria-label="New project name"
              value={newProjectName}
              onChange={(event) => setNewProjectName(event.target.value)}
              placeholder="Project name"
              className="bg-background h-11 w-full rounded-xl border px-3 text-sm"
              maxLength={120}
            />
            {createProject.isError && (
              <p role="alert" className="text-destructive text-sm">
                Could not create the project.
              </p>
            )}
            <Button
              type="button"
              className="w-full"
              onClick={handleCreateAndSave}
              disabled={!newProjectName.trim() || createProject.isPending || save.isPending}
            >
              {createProject.isPending || save.isPending ? 'Saving...' : 'Create project and save'}
            </Button>
          </div>
        )}
        {save.isError && (
          <p role="alert" className="text-destructive text-sm">
            Could not save this material.
          </p>
        )}
        {projects.length > 0 && (
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSave} disabled={!projectId || save.isPending}>
              {save.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
