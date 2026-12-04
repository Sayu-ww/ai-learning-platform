import { BadRequestException, ForbiddenException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { Database } from '@database/database.module';
import * as schema from '@database/schemas';
import { describe, expect, it, vi } from 'vitest';
import { AIService } from './ai.service';

describe('AIService', () => {
  it('rejects managed personal requests when the platform catalog is unavailable', async () => {
    const service = new AIService(
      {} as Database,
      {
        get: vi.fn(() => ''),
      } as unknown as ConfigService,
    );

    await expect(
      service.chat('user-id', {
        model: 'unlisted-model',
        messages: [{ role: 'user', content: 'Explain this topic.' }],
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects empty conversations before attempting provider access', async () => {
    const service = new AIService(
      {} as Database,
      {
        get: vi.fn(() => ''),
      } as unknown as ConfigService,
    );

    await expect(service.chat('user-id', { model: 'model', messages: [] })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('blocks managed chat when a teacher has disabled AI for the participant', async () => {
    const roomId = 'room-id';
    const branchId = 'branch-id';
    const queryResults = new Map<unknown, unknown[]>([
      [schema.roomParticipants, [{ id: 'participant-id' }]],
      [schema.organizationBranches, [{ organizationId: 'organization-id', archivedAt: null }]],
      [schema.organizationAdministrators, []],
      [schema.organizationMemberships, [{ role: 'student' }]],
      [
        schema.organizationAiSettings,
        [
          {
            enabled: true,
            billingMode: 'platform',
            allowedModels: ['allowed-model'],
            monthlyRequestLimit: 100,
          },
        ],
      ],
      [schema.roomAiSettings, []],
      [schema.roomAiParticipantAccess, [{ enabled: false }]],
    ]);
    const select = vi.fn(() => ({
      from: (table: unknown) => ({
        where: () => ({
          limit: async () => queryResults.get(table) ?? [],
        }),
      }),
    }));
    const db = {
      query: {
        rooms: {
          findFirst: vi.fn().mockResolvedValue({ id: roomId, branchId }),
        },
      },
      select,
    } as unknown as Database;
    const service = new AIService(db, { get: vi.fn(() => '') } as unknown as ConfigService);

    await expect(
      service.chat('student-id', {
        roomId,
        model: 'allowed-model',
        messages: [{ role: 'user', content: 'Help me study.' }],
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
