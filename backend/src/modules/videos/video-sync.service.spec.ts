import { ForbiddenException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { Database } from '@database/database.module';
import type { RoomsService } from '@modules/rooms/rooms.service';
import { VideoSyncService } from './video-sync.service';

describe('VideoSyncService', () => {
  it('does not expose sync state to users who are not room participants', async () => {
    const findFirst = vi.fn();
    const db = { query: { videoSyncState: { findFirst } } } as unknown as Database;
    const roomsService = {
      findById: vi.fn().mockResolvedValue({ id: 'room-id' }),
      isParticipant: vi.fn().mockResolvedValue(false),
    } as unknown as RoomsService;
    const service = new VideoSyncService(db, roomsService);

    await expect(
      service.getSyncStateForParticipant('room-id', 'outsider-id'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(findFirst).not.toHaveBeenCalled();
  });

  it('initializes state before enabling synchronization for moderators', async () => {
    const state = {
      id: 'state-id',
      roomId: 'room-id',
      mode: 'synchronized',
      currentTime: 42.5,
      isPlaying: false,
      lastUpdatedBy: 'user-id',
      updatedAt: new Date(),
    };
    const findFirst = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(state);
    const onConflictDoNothing = vi.fn().mockResolvedValue(undefined);
    const values = vi.fn().mockReturnValue({ onConflictDoNothing });
    const insert = vi.fn().mockReturnValue({ values });
    const returning = vi.fn().mockResolvedValue([state]);
    const where = vi.fn().mockReturnValue({ returning });
    const set = vi.fn().mockReturnValue({ where });
    const update = vi.fn().mockReturnValue({ set });
    const db = {
      query: { videoSyncState: { findFirst } },
      insert,
      update,
    } as unknown as Database;
    const roomsService = {
      getParticipantRole: vi.fn().mockResolvedValue('moderator'),
    } as unknown as RoomsService;
    const service = new VideoSyncService(db, roomsService);

    await service.enableSync('room-id', 'user-id', 42.5);

    expect(insert).toHaveBeenCalledOnce();
    expect(onConflictDoNothing).toHaveBeenCalledOnce();
    expect(set).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'synchronized',
        currentTime: 42.5,
        isPlaying: false,
      }),
    );
  });

  it('does not initialize sync state for regular participants', async () => {
    const insert = vi.fn();
    const db = { insert } as unknown as Database;
    const roomsService = {
      getParticipantRole: vi.fn().mockResolvedValue('participant'),
    } as unknown as RoomsService;
    const service = new VideoSyncService(db, roomsService);

    await expect(service.enableSync('room-id', 'user-id', 0)).rejects.toBeInstanceOf(
      ForbiddenException,
    );

    expect(insert).not.toHaveBeenCalled();
  });
});
