import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users.schema';
import { videos } from './videos.schema';
import { organizationBranches } from './organizations.schema';
import { files } from './files.schema';
import { rooms } from './rooms.schema';

export const learningMaterialTypeEnum = pgEnum('learning_material_type', [
  'text',
  'video',
  'file',
  'link',
  'room',
]);
export const learningProgressStatusEnum = pgEnum('learning_progress_status', [
  'not_started',
  'in_progress',
  'review',
  'completed',
  'needs_repeat',
]);

export const courses = pgTable('courses', {
  id: uuid('id')
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  creatorId: uuid('creator_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  branchId: uuid('branch_id').references(() => organizationBranches.id, {
    onDelete: 'restrict',
  }),
  isPublished: boolean('is_published').notNull().default(false),
  sequential: boolean('sequential').notNull().default(false),
  isAiGenerated: boolean('is_ai_generated').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const courseTopics = pgTable('course_topics', {
  id: uuid('id')
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  courseId: uuid('course_id')
    .notNull()
    .references(() => courses.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  order: integer('order').notNull().default(0),
  archivedAt: timestamp('archived_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const lessons = pgTable('lessons', {
  id: uuid('id')
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  courseId: uuid('course_id')
    .notNull()
    .references(() => courses.id, { onDelete: 'cascade' }),
  topicId: uuid('topic_id')
    .notNull()
    .references(() => courseTopics.id, { onDelete: 'restrict' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  order: integer('order').notNull().default(0),
  videoId: uuid('video_id').references(() => videos.id, { onDelete: 'set null' }),
  materialType: learningMaterialTypeEnum('material_type').notNull().default('video'),
  content: text('content'),
  url: text('url'),
  fileId: uuid('file_id').references(() => files.id, { onDelete: 'set null' }),
  roomId: uuid('room_id').references(() => rooms.id, { onDelete: 'set null' }),
  isRequired: boolean('is_required').notNull().default(true),
  requiresReview: boolean('requires_review').notNull().default(true),
  archivedAt: timestamp('archived_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const lessonProgress = pgTable(
  'lesson_progress',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    completed: boolean('completed').notNull().default(false),
    status: learningProgressStatusEnum('status').notNull().default('not_started'),
    lastPosition: integer('last_position').default(0),
    feedback: text('feedback'),
    reviewedBy: uuid('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
    reviewedAt: timestamp('reviewed_at'),
    completedAt: timestamp('completed_at'),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    userLessonUnique: uniqueIndex('lesson_progress_user_lesson_unique').on(
      table.userId,
      table.lessonId,
    ),
  }),
);

export const courseAssignments = pgTable(
  'course_assignments',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    assignedBy: uuid('assigned_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    userCourseUnique: uniqueIndex('course_assignment_user_course_unique').on(
      table.courseId,
      table.userId,
    ),
  }),
);

export const lessonProgressHistory = pgTable('lesson_progress_history', {
  id: uuid('id')
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  progressId: uuid('progress_id')
    .notNull()
    .references(() => lessonProgress.id, { onDelete: 'cascade' }),
  changedBy: uuid('changed_by')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  previousStatus: learningProgressStatusEnum('previous_status'),
  status: learningProgressStatusEnum('status').notNull(),
  feedback: text('feedback'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
