import { relations } from 'drizzle-orm';
import { boardObjects, boards } from './board.schema';
import { messageAttachments, messages } from './chat.schema';
import { files } from './files.schema';
import { profiles } from './profiles.schema';
import { projectItems, projects } from './projects.schema';
import { courses, lessons } from './courses.schema';
import {
  roomInvites,
  roomParticipants,
  roomVideoQueue,
  rooms,
  userVideoProgress,
} from './rooms.schema';
import { users } from './users.schema';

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

export const usersRelations = relations(users, ({ one }) => ({
  profile: one(profiles, {
    fields: [users.id],
    references: [profiles.userId],
  }),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const roomsRelations = relations(rooms, ({ many }) => ({
  participants: many(roomParticipants),
  videoProgress: many(userVideoProgress),
  invites: many(roomInvites),
  videoQueue: many(roomVideoQueue),
  projectItems: many(projectItems),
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

export const coursesRelations = relations(courses, ({ many }) => ({
  lessons: many(lessons),
  projectItems: many(projectItems),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  course: one(courses, {
    fields: [lessons.courseId],
    references: [courses.id],
  }),
  projectItems: many(projectItems),
}));
