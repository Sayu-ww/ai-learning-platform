import type { Project } from '@units/projects';

export function filterProjects(projects: Project[], search: string) {
  const normalizedSearch = search.trim().toLowerCase();
  if (!normalizedSearch) return projects;

  return projects.filter((project) =>
    `${project.name} ${project.description ?? ''}`.toLowerCase().includes(normalizedSearch),
  );
}
