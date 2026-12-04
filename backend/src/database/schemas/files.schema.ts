import { pgTable, uuid, varchar, bigint, timestamp } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users.schema';
import { organizationBranches } from './organizations.schema';
import { courseTopics } from './courses.schema';

export const files = pgTable('files', {
  id: uuid('id')
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  filename: varchar('filename', { length: 255 }).notNull(),
  mimeType: varchar('mime_type', { length: 100 }).notNull(),
  size: bigint('size', { mode: 'number' }).notNull(),
  storagePath: varchar('storage_path', { length: 500 }).notNull(),
  branchId: uuid('branch_id').references(() => organizationBranches.id, {
    onDelete: 'cascade',
  }),
  courseTopicId: uuid('course_topic_id').references(() => courseTopics.id, {
    onDelete: 'restrict',
  }),
  uploadedBy: uuid('uploaded_by')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
