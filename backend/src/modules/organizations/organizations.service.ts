import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { and, asc, desc, eq, gt, isNotNull, isNull, lt, sql } from 'drizzle-orm';
import { DATABASE_CONNECTION, type Database } from '@database/database.module';
import * as schema from '@database/schemas';
import type {
  CreateBranchDto,
  CreateJoinCodeDto,
  CreateOrganizationDto,
  UpdateBranchDto,
} from './dto/organizations.dto';

const DEFAULT_BRANCH_NAME = 'Main branch';
const DEFAULT_JOIN_CODE_USES = 50;

@Injectable()
export class OrganizationsService {
  constructor(@Inject(DATABASE_CONNECTION) private readonly db: Database) {}

  async listSpaces(userId: string) {
    const [memberships, administratorMemberships] = await Promise.all([
      this.db
        .select({
          id: schema.organizationMemberships.id,
          role: schema.organizationMemberships.role,
          status: schema.organizationMemberships.status,
          organization: {
            id: schema.organizations.id,
            name: schema.organizations.name,
          },
          branch: {
            id: schema.organizationBranches.id,
            name: schema.organizationBranches.name,
            enabledTools: schema.organizationBranches.enabledTools,
            joinRequiresApproval: schema.organizationBranches.joinRequiresApproval,
            archivedAt: schema.organizationBranches.archivedAt,
          },
        })
        .from(schema.organizationMemberships)
        .innerJoin(
          schema.organizations,
          eq(schema.organizationMemberships.organizationId, schema.organizations.id),
        )
        .innerJoin(
          schema.organizationBranches,
          eq(schema.organizationMemberships.branchId, schema.organizationBranches.id),
        )
        .where(eq(schema.organizationMemberships.userId, userId)),
      this.db
        .select({
          id: schema.organizationAdministrators.id,
          organization: {
            id: schema.organizations.id,
            name: schema.organizations.name,
          },
          branch: {
            id: schema.organizationBranches.id,
            name: schema.organizationBranches.name,
            enabledTools: schema.organizationBranches.enabledTools,
            joinRequiresApproval: schema.organizationBranches.joinRequiresApproval,
            archivedAt: schema.organizationBranches.archivedAt,
          },
        })
        .from(schema.organizationAdministrators)
        .innerJoin(
          schema.organizations,
          eq(schema.organizationAdministrators.organizationId, schema.organizations.id),
        )
        .innerJoin(
          schema.organizationBranches,
          eq(schema.organizationBranches.organizationId, schema.organizations.id),
        )
        .where(eq(schema.organizationAdministrators.userId, userId)),
    ]);

    return [
      { type: 'personal' as const, id: 'personal', name: 'Personal space' },
      ...administratorMemberships.map((membership) => ({
        type: 'organization' as const,
        id: membership.branch.id,
        membershipId: `${membership.id}:${membership.branch.id}`,
        organization: membership.organization,
        branch: membership.branch,
        role: 'admin' as const,
        status: 'active' as const,
      })),
      ...memberships.map((membership) => ({
        type: 'organization' as const,
        id: membership.branch.id,
        membershipId: membership.id,
        organization: membership.organization,
        branch: membership.branch,
        role: membership.role,
        status: membership.status,
      })),
    ];
  }

  async create(userId: string, data: CreateOrganizationDto) {
    const name = this.normalizeName(data.name);
    const branchName = data.branchName ? this.normalizeName(data.branchName) : DEFAULT_BRANCH_NAME;

    return this.db.transaction(async (tx) => {
      const [organization] = await tx
        .insert(schema.organizations)
        .values({ name, createdBy: userId })
        .returning();
      const [branch] = await tx
        .insert(schema.organizationBranches)
        .values({ organizationId: organization.id, name: branchName })
        .returning();
      const [membership] = await tx
        .insert(schema.organizationAdministrators)
        .values({
          organizationId: organization.id,
          userId,
        })
        .returning();

      return { organization, branch, membership };
    });
  }

  async previewJoinCode(rawCode: string) {
    const { code, branch, organization } = await this.getValidJoinCode(rawCode);
    return {
      organization: { id: organization.id, name: organization.name },
      branch: { id: branch.id, name: branch.name },
      requiresApproval: code.requiresApproval,
      role: 'student' as const,
    };
  }

  async join(userId: string, rawCode: string) {
    const codeHash = this.hashJoinCode(rawCode);
    const now = new Date();

    return this.db.transaction(async (tx) => {
      const [record] = await tx
        .select({
          code: schema.organizationJoinCodes,
          branch: schema.organizationBranches,
          organization: schema.organizations,
        })
        .from(schema.organizationJoinCodes)
        .innerJoin(
          schema.organizationBranches,
          eq(schema.organizationJoinCodes.branchId, schema.organizationBranches.id),
        )
        .innerJoin(
          schema.organizations,
          eq(schema.organizationJoinCodes.organizationId, schema.organizations.id),
        )
        .where(eq(schema.organizationJoinCodes.codeHash, codeHash))
        .limit(1);

      if (!record)
        throw new BadRequestException('This code is invalid. Check it or ask for a new code.');
      this.assertJoinCodeAvailable(record.code, record.branch, now);

      const [updatedCode] = await tx
        .update(schema.organizationJoinCodes)
        .set({ usedCount: sql`${schema.organizationJoinCodes.usedCount} + 1` })
        .where(
          and(
            eq(schema.organizationJoinCodes.id, record.code.id),
            isNull(schema.organizationJoinCodes.revokedAt),
            gt(schema.organizationJoinCodes.expiresAt, now),
            lt(schema.organizationJoinCodes.usedCount, schema.organizationJoinCodes.maxUses),
          ),
        )
        .returning({ id: schema.organizationJoinCodes.id });

      if (!updatedCode) {
        throw new ConflictException('This code is no longer available. Ask for a new code.');
      }

      const [membership] = await tx
        .insert(schema.organizationMemberships)
        .values({
          organizationId: record.organization.id,
          branchId: record.branch.id,
          userId,
          role: 'student',
          status: record.code.requiresApproval ? 'pending' : 'active',
        })
        .onConflictDoNothing()
        .returning({
          id: schema.organizationMemberships.id,
          role: schema.organizationMemberships.role,
          status: schema.organizationMemberships.status,
        });

      if (!membership) {
        throw new ConflictException('You already belong to this branch or have a request pending.');
      }

      return {
        ...membership,
        organization: {
          id: record.organization.id,
          name: record.organization.name,
        },
        branch: { id: record.branch.id, name: record.branch.name },
      };
    });
  }

  async updateOrganization(userId: string, organizationId: string, rawName: string) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const name = this.normalizeName(rawName);
    const [organization] = await this.db
      .update(schema.organizations)
      .set({ name, updatedAt: new Date() })
      .where(eq(schema.organizations.id, organizationId))
      .returning();

    if (!organization) throw new NotFoundException('Organization not found');
    return organization;
  }

  async createBranch(userId: string, organizationId: string, data: CreateBranchDto) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const [branch] = await this.db
      .insert(schema.organizationBranches)
      .values({
        organizationId,
        name: this.normalizeName(data.name),
        joinRequiresApproval: data.joinRequiresApproval ?? false,
        ...(data.enabledTools ? { enabledTools: data.enabledTools } : {}),
      })
      .returning();

    return branch;
  }

  async updateBranch(
    userId: string,
    organizationId: string,
    branchId: string,
    data: UpdateBranchDto,
  ) {
    await this.assertOrganizationAdmin(userId, organizationId);
    if (!Object.keys(data).length) throw new BadRequestException('At least one field is required.');

    const [branch] = await this.db
      .update(schema.organizationBranches)
      .set({
        ...(data.name ? { name: this.normalizeName(data.name) } : {}),
        ...(data.joinRequiresApproval === undefined
          ? {}
          : { joinRequiresApproval: data.joinRequiresApproval }),
        ...(data.enabledTools === undefined ? {} : { enabledTools: data.enabledTools }),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(schema.organizationBranches.id, branchId),
          eq(schema.organizationBranches.organizationId, organizationId),
          isNull(schema.organizationBranches.archivedAt),
        ),
      )
      .returning();

    if (!branch) throw new NotFoundException('Active branch not found');
    return branch;
  }

  async archiveBranch(userId: string, organizationId: string, branchId: string) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const [branch] = await this.db
      .update(schema.organizationBranches)
      .set({ archivedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(schema.organizationBranches.id, branchId),
          eq(schema.organizationBranches.organizationId, organizationId),
          isNull(schema.organizationBranches.archivedAt),
        ),
      )
      .returning({ id: schema.organizationBranches.id });

    if (!branch) throw new NotFoundException('Active branch not found');
    return { archived: true };
  }

  async createJoinCode(
    userId: string,
    organizationId: string,
    branchId: string,
    data: CreateJoinCodeDto,
  ) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const [branch] = await this.db
      .select()
      .from(schema.organizationBranches)
      .where(
        and(
          eq(schema.organizationBranches.id, branchId),
          eq(schema.organizationBranches.organizationId, organizationId),
          isNull(schema.organizationBranches.archivedAt),
        ),
      )
      .limit(1);

    if (!branch) throw new NotFoundException('Active branch not found');

    const code = this.generateJoinCode();
    const expiresAt = new Date(Date.now() + data.expiresInDays * 24 * 60 * 60 * 1000);
    const [joinCode] = await this.db
      .insert(schema.organizationJoinCodes)
      .values({
        organizationId,
        branchId,
        codeHash: this.hashJoinCode(code),
        createdBy: userId,
        expiresAt,
        maxUses: data.maxUses ?? DEFAULT_JOIN_CODE_USES,
        requiresApproval: data.requiresApproval ?? branch.joinRequiresApproval,
      })
      .returning({
        id: schema.organizationJoinCodes.id,
        expiresAt: schema.organizationJoinCodes.expiresAt,
        maxUses: schema.organizationJoinCodes.maxUses,
        requiresApproval: schema.organizationJoinCodes.requiresApproval,
      });

    return { ...joinCode, code };
  }

  async listJoinCodes(userId: string, organizationId: string, branchId: string) {
    await this.assertOrganizationAdmin(userId, organizationId);
    return this.db
      .select({
        id: schema.organizationJoinCodes.id,
        expiresAt: schema.organizationJoinCodes.expiresAt,
        maxUses: schema.organizationJoinCodes.maxUses,
        usedCount: schema.organizationJoinCodes.usedCount,
        requiresApproval: schema.organizationJoinCodes.requiresApproval,
        revokedAt: schema.organizationJoinCodes.revokedAt,
        createdAt: schema.organizationJoinCodes.createdAt,
      })
      .from(schema.organizationJoinCodes)
      .where(
        and(
          eq(schema.organizationJoinCodes.organizationId, organizationId),
          eq(schema.organizationJoinCodes.branchId, branchId),
        ),
      )
      .orderBy(desc(schema.organizationJoinCodes.createdAt));
  }

  async revokeJoinCode(userId: string, organizationId: string, codeId: string) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const [code] = await this.db
      .update(schema.organizationJoinCodes)
      .set({ revokedAt: new Date() })
      .where(
        and(
          eq(schema.organizationJoinCodes.id, codeId),
          eq(schema.organizationJoinCodes.organizationId, organizationId),
          isNull(schema.organizationJoinCodes.revokedAt),
        ),
      )
      .returning({ id: schema.organizationJoinCodes.id });

    if (!code) throw new NotFoundException('Active join code not found');
  }

  async listMembers(userId: string, organizationId: string) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const [branchMembers, administrators] = await Promise.all([
      this.db
        .select({
          id: schema.organizationMemberships.id,
          organizationId: schema.organizationMemberships.organizationId,
          branchId: schema.organizationMemberships.branchId,
          userId: schema.organizationMemberships.userId,
          role: schema.organizationMemberships.role,
          status: schema.organizationMemberships.status,
          createdAt: schema.organizationMemberships.createdAt,
          email: schema.users.email,
          displayName: schema.profiles.displayName,
          branchName: schema.organizationBranches.name,
        })
        .from(schema.organizationMemberships)
        .innerJoin(schema.users, eq(schema.organizationMemberships.userId, schema.users.id))
        .leftJoin(schema.profiles, eq(schema.profiles.userId, schema.users.id))
        .innerJoin(
          schema.organizationBranches,
          eq(schema.organizationMemberships.branchId, schema.organizationBranches.id),
        )
        .where(eq(schema.organizationMemberships.organizationId, organizationId)),
      this.db
        .select({
          id: schema.organizationAdministrators.id,
          organizationId: schema.organizationAdministrators.organizationId,
          userId: schema.organizationAdministrators.userId,
          createdAt: schema.organizationAdministrators.createdAt,
          email: schema.users.email,
          displayName: schema.profiles.displayName,
        })
        .from(schema.organizationAdministrators)
        .innerJoin(schema.users, eq(schema.organizationAdministrators.userId, schema.users.id))
        .leftJoin(schema.profiles, eq(schema.profiles.userId, schema.users.id))
        .where(eq(schema.organizationAdministrators.organizationId, organizationId)),
    ]);

    return [
      ...branchMembers.map((member) => ({ ...member, membershipType: 'branch' as const })),
      ...administrators.map((admin) => ({
        ...admin,
        branchId: null,
        branchName: null,
        role: 'admin' as const,
        status: 'active' as const,
        membershipType: 'administrator' as const,
      })),
    ];
  }

  async listBranchParticipants(userId: string, branchId: string) {
    const branch = await this.db.query.organizationBranches.findFirst({
      where: and(
        eq(schema.organizationBranches.id, branchId),
        isNull(schema.organizationBranches.archivedAt),
      ),
    });
    if (!branch) throw new NotFoundException('Active branch not found');
    await this.assertBranchMember(userId, branchId, branch.organizationId);

    return this.db
      .select({
        userId: schema.organizationMemberships.userId,
        displayName: schema.profiles.displayName,
        email: schema.users.email,
        isGuest: schema.users.isGuest,
        role: schema.organizationMemberships.role,
      })
      .from(schema.organizationMemberships)
      .innerJoin(schema.users, eq(schema.organizationMemberships.userId, schema.users.id))
      .leftJoin(schema.profiles, eq(schema.profiles.userId, schema.users.id))
      .where(
        and(
          eq(schema.organizationMemberships.branchId, branchId),
          eq(schema.organizationMemberships.status, 'active'),
        ),
      )
      .orderBy(asc(schema.profiles.displayName), asc(schema.users.email));
  }

  async updateMemberRole(
    userId: string,
    organizationId: string,
    membershipId: string,
    role: 'teacher' | 'student',
  ) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const [membership] = await this.db
      .update(schema.organizationMemberships)
      .set({ role, updatedAt: new Date() })
      .where(
        and(
          eq(schema.organizationMemberships.id, membershipId),
          eq(schema.organizationMemberships.organizationId, organizationId),
          isNotNull(schema.organizationMemberships.branchId),
        ),
      )
      .returning({
        id: schema.organizationMemberships.id,
        branchId: schema.organizationMemberships.branchId,
        userId: schema.organizationMemberships.userId,
        role: schema.organizationMemberships.role,
      });

    if (!membership) throw new NotFoundException('Branch membership not found');
    return membership;
  }

  async reviewMembership(
    userId: string,
    organizationId: string,
    membershipId: string,
    approved: boolean,
  ) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const membershipScope = and(
      eq(schema.organizationMemberships.id, membershipId),
      eq(schema.organizationMemberships.organizationId, organizationId),
      eq(schema.organizationMemberships.status, 'pending'),
      isNotNull(schema.organizationMemberships.branchId),
    );

    if (!approved) {
      const [removed] = await this.db
        .delete(schema.organizationMemberships)
        .where(membershipScope)
        .returning({ id: schema.organizationMemberships.id });
      if (!removed) throw new NotFoundException('Pending branch request not found');
      return { approved: false };
    }

    const [membership] = await this.db
      .update(schema.organizationMemberships)
      .set({ status: 'active', updatedAt: new Date() })
      .where(membershipScope)
      .returning({
        id: schema.organizationMemberships.id,
        userId: schema.organizationMemberships.userId,
        branchId: schema.organizationMemberships.branchId,
        role: schema.organizationMemberships.role,
        status: schema.organizationMemberships.status,
      });

    if (!membership) throw new NotFoundException('Pending branch request not found');
    return membership;
  }

  async removeMember(userId: string, organizationId: string, membershipId: string) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const [administrator] = await this.db
      .select()
      .from(schema.organizationAdministrators)
      .where(
        and(
          eq(schema.organizationAdministrators.id, membershipId),
          eq(schema.organizationAdministrators.organizationId, organizationId),
        ),
      )
      .limit(1);

    if (administrator) {
      const admins = await this.db
        .select({ id: schema.organizationAdministrators.id })
        .from(schema.organizationAdministrators)
        .where(eq(schema.organizationAdministrators.organizationId, organizationId));
      if (admins.length <= 1) {
        throw new ConflictException('Add another company administrator before removing this one.');
      }
      await this.db.transaction(async (tx) => {
        await tx
          .delete(schema.organizationMemberships)
          .where(
            and(
              eq(schema.organizationMemberships.organizationId, organizationId),
              eq(schema.organizationMemberships.userId, administrator.userId),
            ),
          );
        await tx
          .delete(schema.organizationAdministrators)
          .where(eq(schema.organizationAdministrators.id, membershipId));
      });
      return;
    }

    const [branchMembership] = await this.db
      .select({ id: schema.organizationMemberships.id })
      .from(schema.organizationMemberships)
      .where(
        and(
          eq(schema.organizationMemberships.id, membershipId),
          eq(schema.organizationMemberships.organizationId, organizationId),
        ),
      )
      .limit(1);
    if (!branchMembership) throw new NotFoundException('Organization membership not found');

    await this.db
      .delete(schema.organizationMemberships)
      .where(eq(schema.organizationMemberships.id, membershipId));
  }

  async promoteMemberToAdmin(userId: string, organizationId: string, membershipId: string) {
    await this.assertOrganizationAdmin(userId, organizationId);
    const [branchMember] = await this.db
      .select({
        userId: schema.organizationMemberships.userId,
        organizationId: schema.organizationMemberships.organizationId,
      })
      .from(schema.organizationMemberships)
      .where(
        and(
          eq(schema.organizationMemberships.id, membershipId),
          eq(schema.organizationMemberships.organizationId, organizationId),
          eq(schema.organizationMemberships.status, 'active'),
        ),
      )
      .limit(1);

    if (!branchMember) throw new NotFoundException('Active branch membership not found');

    return this.db.transaction(async (tx) => {
      const [existingAdmin] = await tx
        .select({ id: schema.organizationAdministrators.id })
        .from(schema.organizationAdministrators)
        .where(
          and(
            eq(schema.organizationAdministrators.organizationId, organizationId),
            eq(schema.organizationAdministrators.userId, branchMember.userId),
          ),
        )
        .limit(1);
      if (existingAdmin)
        throw new ConflictException('This user is already a company administrator.');

      const [administrator] = await tx
        .insert(schema.organizationAdministrators)
        .values({
          organizationId,
          userId: branchMember.userId,
        })
        .returning({
          id: schema.organizationAdministrators.id,
          userId: schema.organizationAdministrators.userId,
        });
      await tx
        .delete(schema.organizationMemberships)
        .where(
          and(
            eq(schema.organizationMemberships.organizationId, organizationId),
            eq(schema.organizationMemberships.userId, branchMember.userId),
          ),
        );
      return administrator;
    });
  }

  private async assertOrganizationAdmin(userId: string, organizationId: string) {
    const [membership] = await this.db
      .select({ id: schema.organizationAdministrators.id })
      .from(schema.organizationAdministrators)
      .where(
        and(
          eq(schema.organizationAdministrators.organizationId, organizationId),
          eq(schema.organizationAdministrators.userId, userId),
        ),
      )
      .limit(1);

    if (!membership) throw new ForbiddenException('Company administrator access is required.');
  }

  private async assertBranchMember(userId: string, branchId: string, organizationId: string) {
    const [branchMembership] = await this.db
      .select({ id: schema.organizationMemberships.id })
      .from(schema.organizationMemberships)
      .where(
        and(
          eq(schema.organizationMemberships.branchId, branchId),
          eq(schema.organizationMemberships.userId, userId),
          eq(schema.organizationMemberships.status, 'active'),
        ),
      )
      .limit(1);
    if (branchMembership) return;

    const [administrator] = await this.db
      .select({ id: schema.organizationAdministrators.id })
      .from(schema.organizationAdministrators)
      .where(
        and(
          eq(schema.organizationAdministrators.organizationId, organizationId),
          eq(schema.organizationAdministrators.userId, userId),
        ),
      )
      .limit(1);
    if (!administrator) throw new ForbiddenException('Organization branch access is required.');
  }

  private async getValidJoinCode(rawCode: string) {
    const [record] = await this.db
      .select({
        code: schema.organizationJoinCodes,
        branch: schema.organizationBranches,
        organization: schema.organizations,
      })
      .from(schema.organizationJoinCodes)
      .innerJoin(
        schema.organizationBranches,
        eq(schema.organizationJoinCodes.branchId, schema.organizationBranches.id),
      )
      .innerJoin(
        schema.organizations,
        eq(schema.organizationJoinCodes.organizationId, schema.organizations.id),
      )
      .where(eq(schema.organizationJoinCodes.codeHash, this.hashJoinCode(rawCode)))
      .limit(1);

    if (!record)
      throw new BadRequestException('This code is invalid. Check it or ask for a new code.');
    this.assertJoinCodeAvailable(record.code, record.branch, new Date());
    return record;
  }

  private assertJoinCodeAvailable(
    code: typeof schema.organizationJoinCodes.$inferSelect,
    branch: typeof schema.organizationBranches.$inferSelect,
    now: Date,
  ) {
    if (code.revokedAt) {
      throw new BadRequestException(
        'This code was revoked. Ask the company administrator for a new one.',
      );
    }
    if (code.expiresAt <= now) {
      throw new BadRequestException(
        'This code has expired. Ask the company administrator for a new one.',
      );
    }
    if (code.usedCount >= code.maxUses) {
      throw new BadRequestException(
        'This code has reached its use limit. Ask the company administrator for a new one.',
      );
    }
    if (branch.archivedAt) {
      throw new BadRequestException('This branch is no longer accepting members.');
    }
  }

  private normalizeName(value: string) {
    const name = value.trim();
    if (!name) throw new BadRequestException('A name is required.');
    return name;
  }

  private generateJoinCode() {
    return randomBytes(8).toString('hex').toUpperCase();
  }

  private hashJoinCode(rawCode: string) {
    const normalized = rawCode.trim().toUpperCase();
    if (!/^[A-F0-9]{8,32}$/.test(normalized)) {
      throw new BadRequestException('Enter the company code exactly as provided.');
    }
    return createHash('sha256').update(normalized).digest('hex');
  }
}
