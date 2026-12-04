import { Injectable, Inject, ForbiddenException } from '@nestjs/common';
import { DATABASE_CONNECTION, type Database } from '@database/database.module';
import { eq } from 'drizzle-orm';
import * as schema from '@database/schemas';
import { RoomsService } from '@modules/rooms/rooms.service';

type SyncMode = 'independent' | 'synchronized';

@Injectable()
export class VideoSyncService {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: Database,
    private roomsService: RoomsService,
  ) {}

  async initializeSyncState(roomId: string) {
    const existing = await this.db.query.videoSyncState.findFirst({
      where: eq(schema.videoSyncState.roomId, roomId),
    });

    if (existing) {
      return existing;
    }

    await this.db
      .insert(schema.videoSyncState)
      .values({
        roomId,
        mode: 'independent',
        currentTime: 0,
        isPlaying: false,
      })
      .onConflictDoNothing({ target: schema.videoSyncState.roomId });

    const state = await this.db.query.videoSyncState.findFirst({
      where: eq(schema.videoSyncState.roomId, roomId),
    });

    if (!state) {
      throw new Error(`Could not initialize video sync state for room ${roomId}`);
    }

    return state;
  }

  async getSyncState(roomId: string) {
    const state = await this.db.query.videoSyncState.findFirst({
      where: eq(schema.videoSyncState.roomId, roomId),
    });

    if (!state) {
      return this.initializeSyncState(roomId);
    }

    return state;
  }

  async getSyncStateForParticipant(roomId: string, userId: string) {
    await this.roomsService.findById(roomId, userId);
    if (!(await this.roomsService.isParticipant(roomId, userId))) {
      throw new ForbiddenException('You must join the room to view its video sync state.');
    }
    return this.getSyncState(roomId);
  }

  async ensureCanControl(roomId: string, userId: string) {
    const role = await this.roomsService.getParticipantRole(roomId, userId);

    if (!['owner', 'admin', 'moderator'].includes(role || '')) {
      throw new ForbiddenException('Only room moderators and admins can control video sync');
    }
  }

  async updateSyncState(
    roomId: string,
    userId: string,
    updates: {
      mode?: SyncMode;
      currentTime?: number;
      isPlaying?: boolean;
    },
  ) {
    await this.ensureCanControl(roomId, userId);
    await this.getSyncState(roomId);

    const [updated] = await this.db
      .update(schema.videoSyncState)
      .set({
        ...updates,
        lastUpdatedBy: userId,
        updatedAt: new Date(),
      })
      .where(eq(schema.videoSyncState.roomId, roomId))
      .returning();

    if (!updated) {
      throw new Error(`Could not update video sync state for room ${roomId}`);
    }

    return updated;
  }

  async enableSync(roomId: string, userId: string, time: number) {
    return this.updateSyncState(roomId, userId, {
      mode: 'synchronized',
      currentTime: time,
      isPlaying: false,
    });
  }

  async disableSync(roomId: string, userId: string) {
    return this.updateSyncState(roomId, userId, {
      mode: 'independent',
    });
  }

  async updatePlayState(roomId: string, userId: string, isPlaying: boolean, currentTime?: number) {
    const state = await this.getSyncState(roomId);

    if (state.mode === 'independent') {
      return state;
    }

    const updates: { isPlaying: boolean; currentTime?: number } = { isPlaying };
    if (currentTime !== undefined) {
      updates.currentTime = currentTime;
    }

    return this.updateSyncState(roomId, userId, updates);
  }

  async seekTo(roomId: string, userId: string, time: number) {
    const state = await this.getSyncState(roomId);

    if (state.mode === 'independent') {
      return state;
    }

    return this.updateSyncState(roomId, userId, {
      currentTime: time,
    });
  }
}
