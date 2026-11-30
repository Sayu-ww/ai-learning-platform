import { describe, expect, it } from 'vitest';
import type { Project } from '@units/projects';
import { filterProjects } from './filter-projects.util';

const createProject = (id: string, name: string): Project => ({
  id,
  ownerId: 'owner',
  name,
  description: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

describe('filterProjects', () => {
  it('matches project names and descriptions case-insensitively', () => {
    const projects = [
      createProject('1', 'AI Learning'),
      { ...createProject('2', 'Research'), description: 'Machine learning notes' },
    ];

    expect(filterProjects(projects, '  MACHINE LEARNING ')).toEqual([projects[1]]);
  });
});
