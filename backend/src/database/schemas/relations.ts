import { relations } from 'drizzle-orm';
import { boardObjects, boards } from './board.schema';
import { messageAttachments, messages } from './chat.schema';
import { files } from './files.schema';
import { profiles } from './profiles.schema';
import { projectItems, projects } from './projects.schema';
import {
  courseAssignments,
  courses,
  courseTopics,
  lessonProgress,
  lessonProgressHistory,
  lessons,
} from './courses.schema';
import {
  organizationAdministrators,
  organizationBranches,
  organizationJoinCodes,
  organizationMemberships,
  organizations,
} from './organizations.schema';
import {
  roomInvites,
  roomParticipants,
  roomVideoQueue,
  rooms,
  userVideoProgress,
} from './rooms.schema';
import { users } from './users.schema';
import { videos } from './videos.schema';

export const boardsRelations = relations(boards, ({ one, many }) => ({
  room: one(rooms, {
    fields: [boards.roomId],
    references: [rooms.id],
  }),
  user: one(users, {
    fields: [boards.userId],
    references: [users.id],
  }),
  boardObjects: many(boardObjects),
}));

export const boardObjectsRelations = relations(boardObjects, ({ one }) => ({
  board: one(boards, {
    fields: [boardObjects.boardId],
    references: [boards.id],
  }),
  creator: one(users, {
    fields: [boardObjects.createdBy],
    references: [users.id],
  }),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [users.id],
    references: [profiles.userId],
  }),
  organizationMemberships: many(organizationMemberships),
  organizationAdministrators: many(organizationAdministrators),
  createdOrganizations: many(organizations),
  createdJoinCodes: many(organizationJoinCodes),
  createdCourses: many(courses, { relationName: 'created_courses' }),
  assignedCourses: many(courseAssignments, { relationName: 'course_assignee' }),
  createdCourseAssignments: many(courseAssignments, { relationName: 'course_assigner' }),
  learningProgress: many(lessonProgress, { relationName: 'lesson_learner' }),
  reviewedProgress: many(lessonProgress, { relationName: 'lesson_reviewer' }),
  progressHistoryEdits: many(lessonProgressHistory, { relationName: 'progress_editor' }),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const roomsRelations = relations(rooms, ({ one, many }) => ({
  branch: one(organizationBranches, {
    fields: [rooms.branchId],
    references: [organizationBranches.id],
  }),
  participants: many(roomParticipants),
  videoProgress: many(userVideoProgress),
  invites: many(roomInvites),
  videoQueue: many(roomVideoQueue),
  projectItems: many(projectItems),
}));

export const organizationsRelations = relations(organizations, ({ one, many }) => ({
  creator: one(users, {
    fields: [organizations.createdBy],
    references: [users.id],
  }),
  branches: many(organizationBranches),
  memberships: many(organizationMemberships),
  administrators: many(organizationAdministrators),
  joinCodes: many(organizationJoinCodes),
}));

export const organizationBranchesRelations = relations(organizationBranches, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [organizationBranches.organizationId],
    references: [organizations.id],
  }),
  memberships: many(organizationMemberships),
  joinCodes: many(organizationJoinCodes),
  rooms: many(rooms),
  courses: many(courses),
  files: many(files),
}));

export const organizationMembershipsRelations = relations(organizationMemberships, ({ one }) => ({
  organization: one(organizations, {
    fields: [organizationMemberships.organizationId],
    references: [organizations.id],
  }),
  branch: one(organizationBranches, {
    fields: [organizationMemberships.branchId],
    references: [organizationBranches.id],
  }),
  user: one(users, {
    fields: [organizationMemberships.userId],
    references: [users.id],
  }),
}));

export const organizationAdministratorsRelations = relations(
  organizationAdministrators,
  ({ one }) => ({
    organization: one(organizations, {
      fields: [organizationAdministrators.organizationId],
      references: [organizations.id],
    }),
    user: one(users, {
      fields: [organizationAdministrators.userId],
      references: [users.id],
    }),
  }),
);

export const organizationJoinCodesRelations = relations(organizationJoinCodes, ({ one }) => ({
  organization: one(organizations, {
    fields: [organizationJoinCodes.organizationId],
    references: [organizations.id],
  }),
  branch: one(organizationBranches, {
    fields: [organizationJoinCodes.branchId],
    references: [organizationBranches.id],
  }),
  creator: one(users, {
    fields: [organizationJoinCodes.createdBy],
    references: [users.id],
  }),
}));

export const roomVideoQueueRelations = relations(roomVideoQueue, ({ one }) => ({
  room: one(rooms, {
    fields: [roomVideoQueue.roomId],
    references: [rooms.id],
  }),
  addedBy: one(users, {
    fields: [roomVideoQueue.addedBy],
    references: [users.id],
  }),
}));

export const roomInvitesRelations = relations(roomInvites, ({ one }) => ({
  room: one(rooms, {
    fields: [roomInvites.roomId],
    references: [rooms.id],
  }),
  invitedUser: one(users, {
    fields: [roomInvites.invitedUserId],
    references: [users.id],
  }),
  inviter: one(users, {
    fields: [roomInvites.invitedBy],
    references: [users.id],
  }),
}));

export const roomParticipantsRelations = relations(roomParticipants, ({ one }) => ({
  room: one(rooms, {
    fields: [roomParticipants.roomId],
    references: [rooms.id],
  }),
  user: one(users, {
    fields: [roomParticipants.userId],
    references: [users.id],
  }),
}));

export const userVideoProgressRelations = relations(userVideoProgress, ({ one }) => ({
  room: one(rooms, {
    fields: [userVideoProgress.roomId],
    references: [rooms.id],
  }),
  user: one(users, {
    fields: [userVideoProgress.userId],
    references: [users.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one, many }) => ({
  room: one(rooms, {
    fields: [messages.roomId],
    references: [rooms.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
  attachments: many(messageAttachments),
}));

export const filesRelations = relations(files, ({ one, many }) => ({
  owner: one(users, {
    fields: [files.uploadedBy],
    references: [users.id],
  }),
  branch: one(organizationBranches, {
    fields: [files.branchId],
    references: [organizationBranches.id],
  }),
  courseTopic: one(courseTopics, {
    fields: [files.courseTopicId],
    references: [courseTopics.id],
  }),
  attachments: many(messageAttachments),
  projectItems: many(projectItems),
}));

export const messageAttachmentsRelations = relations(messageAttachments, ({ one }) => ({
  message: one(messages, {
    fields: [messageAttachments.messageId],
    references: [messages.id],
  }),
  file: one(files, {
    fields: [messageAttachments.fileId],
    references: [files.id],
  }),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  creator: one(users, {
    fields: [courses.creatorId],
    references: [users.id],
    relationName: 'created_courses',
  }),
  branch: one(organizationBranches, {
    fields: [courses.branchId],
    references: [organizationBranches.id],
  }),
  lessons: many(lessons),
  assignments: many(courseAssignments),
  projectItems: many(projectItems),
  topics: many(courseTopics),
}));

export const courseTopicsRelations = relations(courseTopics, ({ one, many }) => ({
  course: one(courses, {
    fields: [courseTopics.courseId],
    references: [courses.id],
  }),
  lessons: many(lessons),
  files: many(files),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  course: one(courses, {
    fields: [lessons.courseId],
    references: [courses.id],
  }),
  topic: one(courseTopics, {
    fields: [lessons.topicId],
    references: [courseTopics.id],
  }),
  video: one(videos, {
    fields: [lessons.videoId],
    references: [videos.id],
  }),
  file: one(files, {
    fields: [lessons.fileId],
    references: [files.id],
  }),
  room: one(rooms, {
    fields: [lessons.roomId],
    references: [rooms.id],
  }),
  progress: many(lessonProgress),
  projectItems: many(projectItems),
}));

export const courseAssignmentsRelations = relations(courseAssignments, ({ one }) => ({
  course: one(courses, {
    fields: [courseAssignments.courseId],
    references: [courses.id],
  }),
  user: one(users, {
    fields: [courseAssignments.userId],
    references: [users.id],
    relationName: 'course_assignee',
  }),
  assignedByUser: one(users, {
    fields: [courseAssignments.assignedBy],
    references: [users.id],
    relationName: 'course_assigner',
  }),
}));

export const lessonProgressRelations = relations(lessonProgress, ({ one, many }) => ({
  lesson: one(lessons, {
    fields: [lessonProgress.lessonId],
    references: [lessons.id],
  }),
  user: one(users, {
    fields: [lessonProgress.userId],
    references: [users.id],
    relationName: 'lesson_learner',
  }),
  reviewer: one(users, {
    fields: [lessonProgress.reviewedBy],
    references: [users.id],
    relationName: 'lesson_reviewer',
  }),
  history: many(lessonProgressHistory),
}));

export const lessonProgressHistoryRelations = relations(lessonProgressHistory, ({ one }) => ({
  progress: one(lessonProgress, {
    fields: [lessonProgressHistory.progressId],
    references: [lessonProgress.id],
  }),
  changedByUser: one(users, {
    fields: [lessonProgressHistory.changedBy],
    references: [users.id],
    relationName: 'progress_editor',
  }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(users, {
    fields: [projects.ownerId],
    references: [users.id],
  }),
  items: many(projectItems),
}));

export const projectItemsRelations = relations(projectItems, ({ one }) => ({
  project: one(projects, {
    fields: [projectItems.projectId],
    references: [projects.id],
  }),
  file: one(files, {
    fields: [projectItems.fileId],
    references: [files.id],
  }),
  message: one(messages, {
    fields: [projectItems.messageId],
    references: [messages.id],
  }),
  course: one(courses, {
    fields: [projectItems.courseId],
    references: [courses.id],
  }),
  lesson: one(lessons, {
    fields: [projectItems.lessonId],
    references: [lessons.id],
  }),
  room: one(rooms, {
    fields: [projectItems.roomId],
    references: [rooms.id],
  }),
}));
