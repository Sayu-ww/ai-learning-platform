import {
  Injectable,
  Inject,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { DATABASE_CONNECTION, type Database } from '@database/database.module';
import { eq, and, desc, asc, inArray } from 'drizzle-orm';
import * as schema from '@database/schemas';

type RoomToolId = 'video' | 'whiteboard' | 'code' | 'chats' | 'participants' | 'voice' | 'queue';

@Injectable()
export class RoomsService {
  constructor(@Inject(DATABASE_CONNECTION) private db: Database) {}

  async create(
    ownerId: string,
    data: {
      name: string;
      description?: string;
      type: 'public' | 'private';
      isPermanent?: boolean;
      branchId?: string;
      allowGuests?: boolean;
    },
  ) {
    if (await this.isGuestUser(ownerId)) {
      throw new ForbiddenException('Guest participants cannot create rooms.');
    }
    if (data.branchId) {
      await this.assertCanCreateBranchRoom(ownerId, data.branchId);
      if (data.type === 'public') {
        throw new BadRequestException('Organization rooms cannot be public.');
      }
    }

    const [room] = await this.db
      .insert(schema.rooms)
      .values({
        ...data,
        ownerId,
        isPermanent: data.isPermanent ?? true,
        allowGuests: data.allowGuests ?? false,
      })
      .returning();

    await this.db.insert(schema.roomParticipants).values({
      roomId: room.id,
      userId: ownerId,
      role: 'owner',
    });

    return room;
  }

  async findById(roomId: string, userId?: string) {
    const room = await this.db.query.rooms.findFirst({
      where: eq(schema.rooms.id, roomId),
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (userId && room.branchId && !(await this.hasBranchAccess(room.branchId, userId))) {
      throw new ForbiddenException('Join the organization branch to view this room.');
    }
    if (userId && room.type !== 'public' && !room.allowGuests && (await this.isGuestUser(userId))) {
      throw new ForbiddenException('This room does not allow guest participants.');
    }
    if (
      userId &&
      room.type !== 'public' &&
      !room.branchId &&
      !(await this.isParticipant(roomId, userId))
    ) {
      throw new ForbiddenException('You must join this private room to access it.');
    }

    return room;
  }

  async findPublicRooms(limit = 50) {
    const rooms = await this.db.query.rooms.findMany({
      where: eq(schema.rooms.type, 'public'),
      limit,
      orderBy: (rooms, { desc }) => [desc(rooms.createdAt)],
    });

    return rooms;
  }

  async findUserRooms(userId: string) {
    const participations = await this.db.query.roomParticipants.findMany({
      where: eq(schema.roomParticipants.userId, userId),
      with: {
        room: true,
      },
    });

    return participations.flatMap((participation) =>
      participation.room ? [{ ...participation.room, userRole: participation.role }] : [],
    );
  }

  async update(
    roomId: string,
    userId: string,
    data: Partial<{
      name: string;
      description: string;
      type: 'public' | 'private';
      allowGuests: boolean;
    }>,
  ) {
    await this.checkPermission(roomId, userId, ['owner', 'admin']);
    const room = await this.findById(roomId);
    if (room.branchId && data.type === 'public') {
      throw new BadRequestException('Organization rooms cannot be public.');
    }

    const [updated] = await this.db
      .update(schema.rooms)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(schema.rooms.id, roomId))
      .returning();

    return updated;
  }

  async delete(roomId: string, userId: string) {
    await this.checkPermission(roomId, userId, ['owner']);

    await this.db.delete(schema.rooms).where(eq(schema.rooms.id, roomId));
  }

  async joinRoom(roomId: string, userId: string) {
    const room = await this.findById(roomId, userId);

    const canJoinOrganizationRoom =
      room.branchId !== null && (await this.hasBranchAccess(room.branchId, userId));
    if (room.branchId && !canJoinOrganizationRoom) {
      throw new ForbiddenException('Join the organization branch before entering this room.');
    }
    if (room.type === 'private' && !canJoinOrganizationRoom) {
      throw new ForbiddenException('Cannot join private room without invite');
    }

    // Проверяем, не является ли пользователь уже участником
    const existing = await this.db.query.roomParticipants.findFirst({
      where: and(
        eq(schema.roomParticipants.roomId, roomId),
        eq(schema.roomParticipants.userId, userId),
      ),
    });

    if (existing) {
      console.log(`User ${userId} is already a participant of room ${roomId}`);
      return room;
    }

    // Добавляем пользователя как участника
    await this.db.insert(schema.roomParticipants).values({
      roomId,
      userId,
      role: 'participant',
    });

    console.log(`User ${userId} joined room ${roomId} as participant`);

    return room;
  }

  async addParticipant(roomId: string, userId: string, invitedBy: string) {
    await this.checkPermission(roomId, invitedBy, ['owner', 'admin', 'moderator']);
    const room = await this.findById(roomId);
    if (room.branchId && !(await this.hasBranchAccess(room.branchId, userId))) {
      throw new ForbiddenException('Invite people who belong to this organization branch.');
    }

    const existing = await this.db.query.roomParticipants.findFirst({
      where: and(
        eq(schema.roomParticipants.roomId, roomId),
        eq(schema.roomParticipants.userId, userId),
      ),
    });

    if (existing) {
      return existing;
    }

    const [participant] = await this.db
      .insert(schema.roomParticipants)
      .values({
        roomId,
        userId,
        role: 'participant',
      })
      .returning();

    return participant;
  }

  async removeParticipant(roomId: string, userId: string, removedBy: string) {
    if (userId !== removedBy) {
      await this.checkPermission(roomId, removedBy, ['owner', 'admin', 'moderator']);
    }

    await this.db
      .delete(schema.roomParticipants)
      .where(
        and(eq(schema.roomParticipants.roomId, roomId), eq(schema.roomParticipants.userId, userId)),
      );
  }

  async updateParticipantRole(
    roomId: string,
    userId: string,
    newRole: 'admin' | 'moderator' | 'participant',
    updatedBy: string,
  ) {
    await this.checkPermission(roomId, updatedBy, ['owner']);

    const [updated] = await this.db
      .update(schema.roomParticipants)
      .set({ role: newRole })
      .where(
        and(eq(schema.roomParticipants.roomId, roomId), eq(schema.roomParticipants.userId, userId)),
      )
      .returning();

    return updated;
  }

  async getParticipants(roomId: string, userId: string) {
    await this.findById(roomId, userId);
    const participants = await this.db.query.roomParticipants.findMany({
      where: eq(schema.roomParticipants.roomId, roomId),
      with: {
        user: {
          with: {
            profile: true,
          },
        },
      },
    });

    return participants.flatMap((participant) => {
      if (!participant.user) {
        return [];
      }

      return [
        {
          id: participant.id,
          userId: participant.userId,
          role: participant.role,
          joinedAt: participant.joinedAt,
          user: {
            id: participant.user.id,
            email: participant.user.email,
            profile: participant.user.profile,
          },
        },
      ];
    });
  }

  async getRoomMessages(roomId: string, userId: string) {
    await this.assertRoomToolEnabled(roomId, userId, 'chats');

    const messages = await this.db.query.messages.findMany({
      where: eq(schema.messages.roomId, roomId),
      with: {
        sender: {
          with: {
            profile: true,
          },
        },
        attachments: {
          with: {
            file: true,
          },
        },
      },
      orderBy: [desc(schema.messages.createdAt)],
      limit: 100,
    });

    console.log(`Retrieved ${messages.length} messages for room ${roomId}`);
    return messages.reverse().map(({ attachments, ...message }) => ({
      ...message,
      attachments: attachments.map(({ file, ...attachment }) => ({
        ...attachment,
        file: file
          ? {
              id: file.id,
              filename: file.filename,
              mimeType: file.mimeType,
              size: file.size,
            }
          : null,
      })),
    }));
  }

  async sendRoomMessage(roomId: string, userId: string, content: string, fileIds: string[] = []) {
    const normalizedContent = content.trim();
    const uniqueFileIds = [...new Set(fileIds)];
    if (!normalizedContent && uniqueFileIds.length === 0) {
      throw new BadRequestException('Message cannot be empty');
    }
    if (uniqueFileIds.length > 10) {
      throw new BadRequestException('A message can contain up to 10 files');
    }

    await this.assertRoomToolEnabled(roomId, userId, 'chats');

    const [message] = await this.db.transaction(async (tx) => {
      if (uniqueFileIds.length) {
        const ownedFiles = await tx
          .select({ id: schema.files.id })
          .from(schema.files)
          .where(and(eq(schema.files.uploadedBy, userId), inArray(schema.files.id, uniqueFileIds)));
        if (ownedFiles.length !== uniqueFileIds.length) {
          throw new BadRequestException('One or more attachments are not in your library');
        }
      }

      const [created] = await tx
        .insert(schema.messages)
        .values({
          roomId,
          senderId: userId,
          content: normalizedContent,
        })
        .returning();
      if (uniqueFileIds.length) {
        await tx.insert(schema.messageAttachments).values(
          uniqueFileIds.map((fileId) => ({
            messageId: created.id,
            fileId,
          })),
        );
      }
      return [created];
    });

    console.log(`User ${userId} sent message ${message.id} to room ${roomId}`);

    const result = await this.db.query.messages.findFirst({
      where: eq(schema.messages.id, message.id),
      with: {
        sender: {
          with: {
            profile: true,
          },
        },
        attachments: {
          with: {
            file: true,
          },
        },
      },
    });
    if (!result) {
      throw new Error(`Created message ${message.id} could not be loaded`);
    }

    const { attachments, ...messageData } = result;
    return {
      ...messageData,
      attachments: attachments.map(({ file, ...attachment }) => ({
        ...attachment,
        file: file
          ? {
              id: file.id,
              filename: file.filename,
              mimeType: file.mimeType,
              size: file.size,
            }
          : null,
      })),
    };
  }

  async createInvite(roomId: string, invitedUserId: string, invitedBy: string) {
    await this.checkPermission(roomId, invitedBy, ['owner', 'admin', 'moderator']);
    const room = await this.findById(roomId);
    if (room.branchId && !(await this.hasBranchAccess(room.branchId, invitedUserId))) {
      throw new ForbiddenException('Invite people who belong to this organization branch.');
    }

    const user = await this.db.query.users.findFirst({
      where: eq(schema.users.id, invitedUserId),
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (await this.isParticipant(roomId, invitedUserId)) {
      throw new BadRequestException('User is already a room participant');
    }

    const existingInvite = await this.db.query.roomInvites.findFirst({
      where: and(
        eq(schema.roomInvites.roomId, roomId),
        eq(schema.roomInvites.invitedUserId, invitedUserId),
      ),
    });
    if (existingInvite) {
      return existingInvite;
    }

    const [invite] = await this.db
      .insert(schema.roomInvites)
      .values({
        roomId,
        invitedUserId,
        invitedBy,
      })
      .returning();

    return invite;
  }

  async getInvites(userId: string) {
    const invites = await this.db.query.roomInvites.findMany({
      where: eq(schema.roomInvites.invitedUserId, userId),
      with: {
        room: true,
      },
    });

    return invites;
  }

  async acceptInvite(inviteId: string, userId: string) {
    const invite = await this.db.query.roomInvites.findFirst({
      where: eq(schema.roomInvites.id, inviteId),
    });

    if (!invite || invite.invitedUserId !== userId) {
      throw new ForbiddenException('Invalid invite');
    }

    await this.addParticipant(invite.roomId, userId, invite.invitedBy);

    await this.db.delete(schema.roomInvites).where(eq(schema.roomInvites.id, inviteId));

    return this.findById(invite.roomId);
  }

  async rejectInvite(inviteId: string, userId: string) {
    const invite = await this.db.query.roomInvites.findFirst({
      where: eq(schema.roomInvites.id, inviteId),
    });

    if (!invite || invite.invitedUserId !== userId) {
      throw new ForbiddenException('Invalid invite');
    }

    await this.db.delete(schema.roomInvites).where(eq(schema.roomInvites.id, inviteId));
  }

  private async checkPermission(
    roomId: string,
    userId: string,
    allowedRoles: Array<'owner' | 'admin' | 'moderator' | 'participant'>,
  ) {
    const role = await this.getParticipantRole(roomId, userId);
    if (!role || !allowedRoles.includes(role)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return role;
  }

  async setCurrentVideo(roomId: string, userId: string, videoUrl: string) {
    await this.assertRoomToolEnabled(roomId, userId, 'video');
    await this.checkPermission(roomId, userId, ['owner', 'admin', 'moderator']);

    const videoInfo = this.parseVideoUrl(videoUrl);

    if (!videoInfo) {
      throw new BadRequestException('Invalid video URL');
    }

    return this.db.transaction(async (tx) => {
      const [updated] = await tx
        .update(schema.rooms)
        .set({
          currentVideoUrl: videoUrl,
          currentVideoSource: videoInfo.source,
          currentVideoId: videoInfo.videoId,
          updatedAt: new Date(),
        })
        .where(eq(schema.rooms.id, roomId))
        .returning();

      if (!updated) {
        throw new NotFoundException('Room not found');
      }

      await tx
        .delete(schema.roomVideoQueue)
        .where(
          and(
            eq(schema.roomVideoQueue.roomId, roomId),
            eq(schema.roomVideoQueue.videoId, videoInfo.videoId),
          ),
        );

      return updated;
    });
  }

  async getCurrentVideo(roomId: string, userId: string) {
    const room = await this.findById(roomId, userId);
    if (room.branchId) await this.assertBranchToolEnabled(room.branchId, 'video');

    if (!room.currentVideoUrl) {
      return null;
    }

    return {
      url: room.currentVideoUrl,
      source: room.currentVideoSource,
      videoId: room.currentVideoId,
    };
  }

  async getRoomVideoQueue(roomId: string, userId: string) {
    await this.assertRoomToolEnabled(roomId, userId, 'queue');

    return this.db
      .select()
      .from(schema.roomVideoQueue)
      .where(eq(schema.roomVideoQueue.roomId, roomId))
      .orderBy(asc(schema.roomVideoQueue.createdAt), asc(schema.roomVideoQueue.id));
  }

  async addVideoToQueue(roomId: string, userId: string, videoUrl: string) {
    await this.assertRoomToolEnabled(roomId, userId, 'queue');

    const videoInfo = this.parseVideoUrl(videoUrl);
    if (!videoInfo) {
      throw new BadRequestException('Invalid video URL');
    }

    return this.db.transaction(async (tx) => {
      const [room] = await tx
        .select()
        .from(schema.rooms)
        .where(eq(schema.rooms.id, roomId))
        .for('update');

      if (!room) {
        throw new NotFoundException('Room not found');
      }
      if (room.currentVideoId === videoInfo.videoId) {
        throw new BadRequestException('This video is already playing');
      }

      const [queuedVideo] = await tx
        .insert(schema.roomVideoQueue)
        .values({
          roomId,
          videoUrl,
          videoSource: videoInfo.source,
          videoId: videoInfo.videoId,
          addedBy: userId,
        })
        .onConflictDoNothing()
        .returning();

      if (!queuedVideo) {
        throw new BadRequestException('This video is already in the queue');
      }

      return queuedVideo;
    });
  }

  async removeVideoFromQueue(roomId: string, queueItemId: string, userId: string) {
    await this.assertRoomToolEnabled(roomId, userId, 'queue');
    const role = await this.getParticipantRole(roomId, userId);
    if (!role) {
      throw new ForbiddenException('Join the room to manage its video queue');
    }

    const [queuedVideo] = await this.db
      .select()
      .from(schema.roomVideoQueue)
      .where(
        and(eq(schema.roomVideoQueue.id, queueItemId), eq(schema.roomVideoQueue.roomId, roomId)),
      );

    if (!queuedVideo) {
      throw new NotFoundException('Queued video not found');
    }

    const canManageQueue = ['owner', 'admin', 'moderator'].includes(role);
    if (!canManageQueue && queuedVideo.addedBy !== userId) {
      throw new ForbiddenException('You can only remove videos you added');
    }

    await this.db.delete(schema.roomVideoQueue).where(eq(schema.roomVideoQueue.id, queueItemId));
  }

  async advanceVideoQueue(roomId: string, userId: string, expectedVideoId: string | null) {
    await this.assertRoomToolEnabled(roomId, userId, 'queue');
    await this.checkPermission(roomId, userId, ['owner', 'admin', 'moderator']);

    return this.db.transaction(async (tx) => {
      const [room] = await tx
        .select()
        .from(schema.rooms)
        .where(eq(schema.rooms.id, roomId))
        .for('update');

      if (!room) {
        throw new NotFoundException('Room not found');
      }
      if ((room.currentVideoId ?? null) !== expectedVideoId) {
        return null;
      }

      const [nextVideo] = await tx
        .select()
        .from(schema.roomVideoQueue)
        .where(eq(schema.roomVideoQueue.roomId, roomId))
        .orderBy(asc(schema.roomVideoQueue.createdAt), asc(schema.roomVideoQueue.id))
        .limit(1);

      if (!nextVideo) {
        return null;
      }

      const [updatedRoom] = await tx
        .update(schema.rooms)
        .set({
          currentVideoUrl: nextVideo.videoUrl,
          currentVideoSource: nextVideo.videoSource,
          currentVideoId: nextVideo.videoId,
          updatedAt: new Date(),
        })
        .where(eq(schema.rooms.id, roomId))
        .returning();

      await tx.delete(schema.roomVideoQueue).where(eq(schema.roomVideoQueue.id, nextVideo.id));

      if (!updatedRoom) {
        throw new Error(`Could not advance video queue for room ${roomId}`);
      }

      return {
        url: nextVideo.videoUrl,
        source: nextVideo.videoSource,
        videoId: nextVideo.videoId,
        autoplay: true,
      };
    });
  }

  private parseVideoUrl(url: string): { source: string; videoId: string } | null {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();
      const segments = urlObj.pathname.split('/').filter(Boolean);

      if (hostname === 'youtu.be') {
        const videoId = segments[0];
        if (videoId) {
          return { source: 'youtube', videoId };
        }
      }

      if (hostname === 'youtube.com' || hostname.endsWith('.youtube.com')) {
        const isVideoPath = ['shorts', 'embed', 'live', 'v'].includes(segments[0]);
        const videoId = urlObj.searchParams.get('v') || (isVideoPath ? segments[1] : undefined);
        if (videoId) {
          return { source: 'youtube', videoId };
        }
      }

      return null;
    } catch {
      return null;
    }
  }

  async isParticipant(roomId: string, userId: string): Promise<boolean> {
    const participant = await this.db.query.roomParticipants.findFirst({
      where: and(
        eq(schema.roomParticipants.roomId, roomId),
        eq(schema.roomParticipants.userId, userId),
      ),
    });

    if (!participant) return false;
    const room = await this.db.query.rooms.findFirst({
      where: eq(schema.rooms.id, roomId),
    });
    if (room && room.type !== 'public' && !room.allowGuests && (await this.isGuestUser(userId))) {
      return false;
    }
    return Boolean(room && (!room.branchId || (await this.hasBranchAccess(room.branchId, userId))));
  }

  async isRoomToolEnabled(roomId: string, userId: string, tool: RoomToolId) {
    if (!(await this.isParticipant(roomId, userId))) return false;
    const room = await this.db.query.rooms.findFirst({
      where: eq(schema.rooms.id, roomId),
    });
    if (!room) return false;

    if (tool === 'queue') {
      const user = await this.db.query.users.findFirst({
        where: eq(schema.users.id, userId),
        columns: { role: true, isGuest: true },
      });
      if (!user || user.isGuest) return false;
      const role = room.branchId ? await this.getBranchRole(room.branchId, userId) : user.role;
      if (!role || role === 'student') return false;
    }

    if (!room.branchId) return true;

    return this.isBranchToolEnabled(room.branchId, tool);
  }

  private async isBranchToolEnabled(branchId: string, tool: RoomToolId) {
    const branch = await this.db.query.organizationBranches.findFirst({
      where: eq(schema.organizationBranches.id, branchId),
    });
    return Boolean(branch?.enabledTools.includes(tool));
  }

  private async assertBranchToolEnabled(branchId: string, tool: RoomToolId) {
    if (!(await this.isBranchToolEnabled(branchId, tool))) {
      throw new ForbiddenException(`The ${tool} tool is not available in this room.`);
    }
  }

  async assertRoomToolEnabled(roomId: string, userId: string, tool: RoomToolId) {
    if (!(await this.isRoomToolEnabled(roomId, userId, tool))) {
      throw new ForbiddenException(`The ${tool} tool is not available in this room.`);
    }
  }

  async getParticipantRole(roomId: string, userId: string) {
    const participant = await this.db.query.roomParticipants.findFirst({
      where: and(
        eq(schema.roomParticipants.roomId, roomId),
        eq(schema.roomParticipants.userId, userId),
      ),
    });

    if (!participant) return undefined;
    const room = await this.db.query.rooms.findFirst({
      where: eq(schema.rooms.id, roomId),
    });
    if (!room) return undefined;
    if (!room.branchId) return participant.role;

    const branchRole = await this.getBranchRole(room.branchId, userId);
    if (!branchRole) return undefined;
    if (participant.role === 'owner') return participant.role;
    return branchRole === 'admin' || branchRole === 'teacher' ? 'admin' : participant.role;
  }

  private async assertCanCreateBranchRoom(userId: string, branchId: string) {
    const [branch] = await this.db
      .select({
        id: schema.organizationBranches.id,
        archivedAt: schema.organizationBranches.archivedAt,
      })
      .from(schema.organizationBranches)
      .where(eq(schema.organizationBranches.id, branchId))
      .limit(1);

    if (!branch || branch.archivedAt) {
      throw new NotFoundException('Active organization branch not found');
    }

    const role = await this.getBranchRole(branchId, userId);
    if (role !== 'admin' && role !== 'teacher') {
      throw new ForbiddenException('Only company administrators and teachers can create rooms.');
    }
  }

  private async hasBranchAccess(branchId: string, userId: string) {
    return Boolean(await this.getBranchRole(branchId, userId));
  }

  private async isGuestUser(userId: string) {
    const user = await this.db.query.users.findFirst({
      where: eq(schema.users.id, userId),
      columns: { isGuest: true },
    });
    return user?.isGuest ?? false;
  }

  private async getBranchRole(branchId: string, userId: string) {
    const [branch] = await this.db
      .select({ organizationId: schema.organizationBranches.organizationId })
      .from(schema.organizationBranches)
      .where(eq(schema.organizationBranches.id, branchId))
      .limit(1);

    if (!branch) return undefined;

    const [administrator] = await this.db
      .select({ id: schema.organizationAdministrators.id })
      .from(schema.organizationAdministrators)
      .where(
        and(
          eq(schema.organizationAdministrators.organizationId, branch.organizationId),
          eq(schema.organizationAdministrators.userId, userId),
        ),
      )
      .limit(1);
    if (administrator) return 'admin' as const;

    const [membership] = await this.db
      .select({ role: schema.organizationMemberships.role })
      .from(schema.organizationMemberships)
      .where(
        and(
          eq(schema.organizationMemberships.branchId, branchId),
          eq(schema.organizationMemberships.userId, userId),
          eq(schema.organizationMemberships.status, 'active'),
        ),
      )
      .limit(1);

    return membership?.role;
  }

  async saveVideoProgress(
    roomId: string,
    userId: string,
    videoId: string,
    currentTime: number,
    duration?: number,
  ) {
    await this.assertRoomToolEnabled(roomId, userId, 'video');

    // Find existing progress record
    const existing = await this.db.query.userVideoProgress.findFirst({
      where: and(
        eq(schema.userVideoProgress.roomId, roomId),
        eq(schema.userVideoProgress.userId, userId),
        eq(schema.userVideoProgress.videoId, videoId),
      ),
    });

    if (existing) {
      // Update existing record
      const [updated] = await this.db
        .update(schema.userVideoProgress)
        .set({
          playbackTime: currentTime,
          duration: duration ?? existing.duration,
          updatedAt: new Date(),
        })
        .where(eq(schema.userVideoProgress.id, existing.id))
        .returning();

      return updated;
    } else {
      // Create new record
      const [created] = await this.db
        .insert(schema.userVideoProgress)
        .values({
          roomId,
          userId,
          videoId,
          playbackTime: currentTime,
          duration,
        })
        .returning();

      return created;
    }
  }

  async getVideoProgress(roomId: string, userId: string, videoId: string) {
    await this.assertRoomToolEnabled(roomId, userId, 'video');
    const progress = await this.db.query.userVideoProgress.findFirst({
      where: and(
        eq(schema.userVideoProgress.roomId, roomId),
        eq(schema.userVideoProgress.userId, userId),
        eq(schema.userVideoProgress.videoId, videoId),
      ),
    });

    return progress;
  }
}
