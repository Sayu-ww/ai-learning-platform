import { ForbiddenException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { Database } from '@database/database.module';
import * as schema from '@database/schemas';
import { OrganizationsService } from './organizations.service';

describe('OrganizationsService', () => {
  it('creates the initial branch and company administrator together', async () => {
    const organization = { id: 'organization-id', name: 'North College' };
    const branch = { id: 'branch-id', name: 'Main branch' };
    const administrator = { id: 'admin-id', userId: 'owner-id' };
    const results = [[organization], [branch], [administrator]];
    const insert = vi.fn(() => ({
      values: vi.fn(() => ({
        returning: vi.fn().mockResolvedValue(results.shift()),
      })),
    }));
    const transaction = vi.fn((work: (tx: { insert: typeof insert }) => Promise<unknown>) =>
      work({ insert }),
    );
    const service = new OrganizationsService({
      transaction,
    } as unknown as Database);

    await service.create('owner-id', { name: ' North College ' });

    expect(transaction).toHaveBeenCalledOnce();
    expect(insert).toHaveBeenNthCalledWith(3, schema.organizationAdministrators);
  });

  it('does not allow a non-administrator to rename an organization', async () => {
    const limit = vi.fn().mockResolvedValue([]);
    const where = vi.fn(() => ({ limit }));
    const from = vi.fn(() => ({ where }));
    const select = vi.fn(() => ({ from }));
    const update = vi.fn();
    const service = new OrganizationsService({ select, update } as unknown as Database);

    await expect(
      service.updateOrganization('student-id', 'organization-id', 'New name'),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(update).not.toHaveBeenCalled();
  });

  it('lists only active branch participants for an authenticated branch member', async () => {
    const participants = [
      {
        userId: 'member-id',
        displayName: 'Member',
        email: 'member@example.com',
        isGuest: false,
        role: 'student',
      },
    ];
    const branchLimit = vi.fn().mockResolvedValue([{ id: 'membership-id' }]);
    const authorization = {
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      limit: branchLimit,
    };
    const memberList = {
      from: vi.fn().mockReturnThis(),
      innerJoin: vi.fn().mockReturnThis(),
      leftJoin: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockResolvedValue(participants),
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
      },
      select: vi
        .fn()
        .mockReturnValueOnce(authorization)
        .mockReturnValueOnce(memberList),
    } as unknown as Database;
    const service = new OrganizationsService(db);

    await expect(service.listBranchParticipants('member-id', 'branch-id')).resolves.toEqual(
      participants,
    );
    expect(db.select).toHaveBeenCalledTimes(2);
  });
});
