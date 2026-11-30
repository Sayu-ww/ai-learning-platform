import { describe, expect, it } from 'vitest';
import type { ProjectItem } from '@units/projects';
import { filterProjectItems } from './filter-project-items.util';

const createItem = (id: string, overrides: Partial<ProjectItem> = {}): ProjectItem => ({
  id,
  projectId: 'project-1',
  type: 'note',
  title: null,
  content: null,
  fileId: null,
  messageId: null,
  courseId: null,
  lessonId: null,
  roomId: null,
  videoUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  file: null,
  message: null,
  course: null,
  lesson: null,
  room: null,
  ...overrides,
});

describe('filterProjectItems', () => {
  it('searches saved content case-insensitively and returns newest items first', () => {
    const older = createItem('older', {
      type: 'file',
      file: { id: 'file-1', filename: 'Lecture notes.pdf', mimeType: 'application/pdf', size: 1 },
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    const newer = createItem('newer', {
      type: 'note',
      content: 'Keep these research notes',
      createdAt: '2026-02-01T00:00:00.000Z',
    });

    expect(filterProjectItems([older, newer], 'LECTURE')).toEqual([older]);
    expect(filterProjectItems([older, newer], '', 'note')).toEqual([newer]);
  });
});
