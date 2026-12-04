import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { organizations, organizationBranches } from './organizations.schema';
import { rooms } from './rooms.schema';
import { users } from './users.schema';

export const organizationAiBillingModeEnum = pgEnum('organization_ai_billing_mode', [
  'platform',
  'byok',
]);

export const organizationAiSettings = pgTable(
  'organization_ai_settings',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    enabled: boolean('enabled').notNull().default(false),
    billingMode: organizationAiBillingModeEnum('billing_mode').notNull().default('platform'),
    allowedModels: jsonb('allowed_models')
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    encryptedProviderKey: text('encrypted_provider_key'),
    monthlyRequestLimit: integer('monthly_request_limit').notNull().default(1000),
    updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    organizationSettingsUnique: uniqueIndex('organization_ai_settings_org_unique').on(
      table.organizationId,
    ),
  }),
);

export const roomAiSettings = pgTable('room_ai_settings', {
  roomId: uuid('room_id')
    .primaryKey()
    .references(() => rooms.id, { onDelete: 'cascade' }),
  enabled: boolean('enabled').notNull().default(true),
  updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const roomAiParticipantAccess = pgTable(
  'room_ai_participant_access',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    roomId: uuid('room_id')
      .notNull()
      .references(() => rooms.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    enabled: boolean('enabled').notNull(),
    updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    roomParticipantAccessUnique: uniqueIndex('room_ai_participant_access_unique').on(
      table.roomId,
      table.userId,
    ),
  }),
);

export const aiUsage = pgTable(
  'ai_usage',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    organizationId: uuid('organization_id').references(() => organizations.id, {
      onDelete: 'cascade',
    }),
    branchId: uuid('branch_id').references(() => organizationBranches.id, {
      onDelete: 'set null',
    }),
    roomId: uuid('room_id').references(() => rooms.id, { onDelete: 'set null' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    model: varchar('model', { length: 255 }).notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    organizationUsageIndex: index('ai_usage_organization_created_idx').on(
      table.organizationId,
      table.createdAt,
    ),
    userUsageIndex: index('ai_usage_user_created_idx').on(table.userId, table.createdAt),
  }),
);
