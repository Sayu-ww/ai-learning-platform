import { relations } from 'drizzle-orm';
import { boardObjects, boards } from './board.schema';
import { messages } from './chat.schema';
import { profiles } from './profiles.schema';
import { roomInvites, roomParticipants, rooms, userVideoProgress } from './rooms.schema';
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

export const messagesRelations = relations(messages, ({ one }) => ({
  room: one(rooms, {
    fields: [messages.roomId],
    references: [rooms.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));
