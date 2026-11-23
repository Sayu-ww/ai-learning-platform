import { NotFoundException } from '@nestjs/common';
import type { Database } from '@database/database.module';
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
    const service = new ProjectsService(db);

    await expect(service.getMine('not-the-owner', 'private-project')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(findFirst).toHaveBeenCalledOnce();
  });
});
