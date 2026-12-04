import { sql } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { users } from './users.schema';

export const organizationRoleEnum = pgEnum('organization_role', ['admin', 'teacher', 'student']);
export const organizationMembershipStatusEnum = pgEnum('organization_membership_status', [
  'pending',
  'active',
]);

export const organizations = pgTable('organizations', {
  id: uuid('id')
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  name: varchar('name', { length: 160 }).notNull(),
  createdBy: uuid('created_by')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const organizationBranches = pgTable('organization_branches', {
  id: uuid('id')
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  organizationId: uuid('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 160 }).notNull(),
  joinRequiresApproval: boolean('join_requires_approval').notNull().default(false),
  enabledTools: jsonb('enabled_tools')
    .$type<string[]>()
    .notNull()
    .default(sql`'["video","whiteboard","code","chats","participants","voice","queue"]'::jsonb`),
  archivedAt: timestamp('archived_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const organizationMemberships = pgTable(
  'organization_memberships',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => organizationBranches.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: organizationRoleEnum('role').notNull(),
    status: organizationMembershipStatusEnum('status').notNull().default('active'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    branchMembershipUnique: uniqueIndex('organization_branch_membership_unique').on(
      table.branchId,
      table.userId,
    ),
  }),
);

export const organizationAdministrators = pgTable(
  'organization_administrators',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    organizationAdministratorUnique: uniqueIndex('organization_administrator_unique').on(
      table.organizationId,
      table.userId,
    ),
  }),
);

export const organizationJoinCodes = pgTable(
  'organization_join_codes',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => organizationBranches.id, { onDelete: 'cascade' }),
    codeHash: varchar('code_hash', { length: 64 }).notNull(),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    expiresAt: timestamp('expires_at').notNull(),
    maxUses: integer('max_uses').notNull().default(50),
    usedCount: integer('used_count').notNull().default(0),
    requiresApproval: boolean('requires_approval').notNull().default(false),
    revokedAt: timestamp('revoked_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    codeHashUnique: uniqueIndex('organization_join_code_hash_unique').on(table.codeHash),
  }),
);
