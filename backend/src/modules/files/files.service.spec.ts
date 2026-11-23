import { ForbiddenException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { Database } from '@database/database.module';
import { describe, expect, it, vi } from 'vitest';
import { FilesService } from './files.service';

describe('FilesService access control', () => {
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
    const configValues = {
      MINIO_BUCKET: 'uploads',
      MINIO_ENDPOINT: 'localhost',
      MINIO_PORT: '9000',
      MINIO_USE_SSL: 'false',
      MINIO_ACCESS_KEY: 'test-access-key',
      MINIO_SECRET_KEY: 'test-secret-key',
    };
    const config = {
      get: vi.fn((key: keyof typeof configValues) => configValues[key]),
    } as unknown as ConfigService;
    const service = new FilesService(db, config);

    await expect(service.getDownload('other-user', 'file-id')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(limit).toHaveBeenCalledOnce();
  });
});
