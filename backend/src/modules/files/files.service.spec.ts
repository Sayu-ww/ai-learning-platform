import { ForbiddenException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { Database } from '@database/database.module';
import type { CoursesService } from '@modules/courses/courses.service';
import { describe, expect, it, vi } from 'vitest';
import { FilesService } from './files.service';

describe('FilesService access control', () => {
  const configValues = {
    MINIO_BUCKET: 'uploads',
    MINIO_ENDPOINT: 'localhost',
    MINIO_PORT: '9000',
    MINIO_USE_SSL: 'false',
    MINIO_ACCESS_KEY: 'test-access-key',
    MINIO_SECRET_KEY: 'test-secret-key',
  };
  const createConfig = () =>
    ({
      get: vi.fn((key: keyof typeof configValues) => configValues[key]),
    }) as unknown as ConfigService;

  it('does not expose a private file unless the user can access its room attachment', async () => {
    const join = vi.fn().mockReturnThis();
    const limit = vi.fn().mockResolvedValue([]);
    const query = { from: join, innerJoin: join, where: join, limit };
    const db = {
      query: {
        files: {
          findFirst: vi.fn().mockResolvedValue({
            id: 'file-id',
            uploadedBy: 'owner-id',
            storagePath: 'object-id',
          }),
        },
      },
      select: vi.fn().mockReturnValue(query),
    } as unknown as Database;
    const coursesService = {
      canAccessMaterialFile: vi.fn().mockResolvedValue(false),
    };
    const service = new FilesService(
      db,
      createConfig(),
      coursesService as unknown as CoursesService,
    );

    await expect(service.getDownload('other-user', 'file-id')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(limit).toHaveBeenCalledOnce();
    expect(coursesService.canAccessMaterialFile).toHaveBeenCalledWith('other-user', 'file-id');
  });

  it('allows a learner to download a file attached to accessible learning material', async () => {
    const query = {
      from: vi.fn().mockReturnThis(),
      innerJoin: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue([]),
    };
    const db = {
      query: {
        files: {
          findFirst: vi.fn().mockResolvedValue({
            id: 'file-id',
            filename: 'lesson.pdf',
            mimeType: 'application/pdf',
            size: 12,
            uploadedBy: 'teacher-id',
            createdAt: new Date(),
            storagePath: 'object-id',
          }),
        },
      },
      select: vi.fn().mockReturnValue(query),
    } as unknown as Database;
    const coursesService = {
      canAccessMaterialFile: vi.fn().mockResolvedValue(true),
    };
    const service = new FilesService(
      db,
      createConfig(),
      coursesService as unknown as CoursesService,
    );
    const stream = { pipe: vi.fn() };
    Object.defineProperty(service, 'client', {
      value: { getObject: vi.fn().mockResolvedValue(stream) },
    });

    await expect(service.getDownload('learner-id', 'file-id')).resolves.toMatchObject({
      file: { filename: 'lesson.pdf' },
      stream,
    });
    expect(coursesService.canAccessMaterialFile).toHaveBeenCalledWith('learner-id', 'file-id');
  });

  it('does not let a former topic-image uploader bypass current course access', async () => {
    const db = {
      query: {
        files: {
          findFirst: vi.fn().mockResolvedValue({
            id: 'image-id',
            uploadedBy: 'former-teacher',
            courseTopicId: 'topic-id',
            storagePath: 'object-id',
          }),
        },
      },
    } as unknown as Database;
    const coursesService = {
      canAccessMaterialFile: vi.fn().mockResolvedValue(false),
    };
    const service = new FilesService(
      db,
      createConfig(),
      coursesService as unknown as CoursesService,
    );

    await expect(service.getDownload('former-teacher', 'image-id')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(coursesService.canAccessMaterialFile).toHaveBeenCalledWith('former-teacher', 'image-id');
  });

  it('prevents deleting a file still used by active learning material', async () => {
    const db = {
      query: {
        files: {
          findFirst: vi.fn().mockResolvedValue({
            id: 'file-id',
            uploadedBy: 'teacher-id',
            storagePath: 'object-id',
          }),
        },
      },
      select: vi.fn().mockReturnValue({
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue([{ id: 'lesson-id' }]),
      }),
    } as unknown as Database;
    const service = new FilesService(db, createConfig(), {
      canAccessMaterialFile: vi.fn(),
    } as unknown as CoursesService);

    await expect(service.deleteMine('teacher-id', 'file-id')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('does not expose organization files to users outside the branch', async () => {
    const limit = vi.fn().mockResolvedValue([]);
    const query = {
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      limit,
    };
    const db = {
      query: {
        organizationBranches: {
          findFirst: vi.fn().mockResolvedValue({
            id: 'branch-id',
            organizationId: 'organization-id',
            archivedAt: null,
          }),
        },
        files: { findMany: vi.fn() },
      },
      select: vi.fn().mockReturnValue(query),
    } as unknown as Database;
    const service = new FilesService(db, createConfig(), {
      canAccessMaterialFile: vi.fn(),
    } as unknown as CoursesService);

    await expect(service.listOrganizationFiles('outsider-id', 'branch-id')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(db.query.files.findMany).not.toHaveBeenCalled();
  });

  it('stores Markdown images as assets of an authorized course topic', async () => {
    const file = {
      id: 'image-id',
      filename: 'diagram.png',
      mimeType: 'image/png',
      size: 4,
      uploadedBy: 'teacher-id',
      branchId: null,
      courseTopicId: 'topic-id',
      createdAt: new Date(),
    };
    const values = vi.fn().mockReturnValue({
      returning: vi.fn().mockResolvedValue([file]),
    });
    const db = {
      insert: vi.fn().mockReturnValue({ values }),
    } as unknown as Database;
    const coursesService = {
      assertTopicManager: vi.fn().mockResolvedValue(undefined),
    };
    const service = new FilesService(
      db,
      createConfig(),
      coursesService as unknown as CoursesService,
    );
    const putObject = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(service, 'client', { value: { putObject } });

    await expect(
      service.uploadMarkdownImage('teacher-id', 'course-id', 'topic-id', {
        buffer: Buffer.from('png'),
        originalname: 'diagram.png',
        mimetype: 'image/png',
        size: 4,
      }),
    ).resolves.toMatchObject({ id: 'image-id', filename: 'diagram.png' });

    expect(coursesService.assertTopicManager).toHaveBeenCalledWith(
      'teacher-id',
      'course-id',
      'topic-id',
    );
    expect(values).toHaveBeenCalledWith(
      expect.objectContaining({ uploadedBy: 'teacher-id', courseTopicId: 'topic-id' }),
    );
    expect(putObject).toHaveBeenCalledOnce();
  });

  it('rejects non-image Markdown uploads before storing them', async () => {
    const putObject = vi.fn();
    const service = new FilesService({ insert: vi.fn() } as unknown as Database, createConfig(), {
      assertTopicManager: vi.fn().mockResolvedValue(undefined),
    } as unknown as CoursesService);
    Object.defineProperty(service, 'client', { value: { putObject } });

    await expect(
      service.uploadMarkdownImage('teacher-id', 'course-id', 'topic-id', {
        buffer: Buffer.from('not image'),
        originalname: 'payload.svg',
        mimetype: 'image/svg+xml',
        size: 9,
      }),
    ).rejects.toThrow('Choose a PNG, JPEG, GIF, WebP, or AVIF image');
    expect(putObject).not.toHaveBeenCalled();
  });
});
