import { sql } from 'drizzle-orm';
import { index, pgEnum, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { courses, lessons } from './courses.schema';
import { files } from './files.schema';
import { messages } from './chat.schema';
import { rooms } from './rooms.schema';
import { users } from './users.schema';

export const projectItemTypes = [
  'file',
  'note',
  'room_message',
  'ai_response',
  'course',
  'video',
] as const;
export type ProjectItemType = (typeof projectItemTypes)[number];

export const projectItemTypeEnum = pgEnum('project_item_type', projectItemTypes);

export const projects = pgTable(
  'projects',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 120 }).notNull(),
    description: text('description'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    ownerIdIndex: index('projects_owner_id_idx').on(table.ownerId),
  }),
);

export const projectItems = pgTable(
  'project_items',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    type: projectItemTypeEnum('type').notNull(),
    title: varchar('title', { length: 255 }),
    content: text('content'),
    fileId: uuid('file_id').references(() => files.id, { onDelete: 'cascade' }),
    messageId: uuid('message_id').references(() => messages.id, { onDelete: 'cascade' }),
    courseId: uuid('course_id').references(() => courses.id, { onDelete: 'cascade' }),
    lessonId: uuid('lesson_id').references(() => lessons.id, { onDelete: 'cascade' }),
    roomId: uuid('room_id').references(() => rooms.id, { onDelete: 'set null' }),
    videoUrl: text('video_url'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    projectIdIndex: index('project_items_project_id_idx').on(table.projectId),
    roomIdIndex: index('project_items_room_id_idx').on(table.roomId),
  }),
);
