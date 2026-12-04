import { NotFoundException } from '@nestjs/common';
import type { Database } from '@database/database.module';
import type { CoursesService } from '@modules/courses/courses.service';
import { describe, expect, it, vi } from 'vitest';
import { ProjectsService } from './projects.service';

describe('ProjectsService privacy', () => {
  it('does not return a project owned by another user', async () => {
    const findFirst = vi.fn().mockResolvedValue(undefined);
    const db = {
      query: {
        projects: { findFirst },
      },
    } as unknown as Database;
    const coursesService = {
      hasCourseAccess: vi.fn(),
      getCourse: vi.fn(),
      listCourses: vi.fn(),
    } as unknown as CoursesService;
    const service = new ProjectsService(db, coursesService);

    await expect(service.getMine('not-the-owner', 'private-project')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(findFirst).toHaveBeenCalledOnce();
  });
});
