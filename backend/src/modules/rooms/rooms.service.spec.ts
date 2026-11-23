import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { Database } from '@database/database.module';
import { RoomsService } from './rooms.service';

describe('RoomsService invitations', () => {
  it('does not create another invite when one is already pending', async () => {
    const existingInvite = { id: 'invite-id', roomId: 'room-id', invitedUserId: 'guest-id' };
    const findParticipant = vi
      .fn()
      .mockResolvedValueOnce({ role: 'owner' })
      .mockResolvedValueOnce(undefined);
    const findFirstInvite = vi.fn().mockResolvedValue(existingInvite);
    const insert = vi.fn();
    const db = {
      query: {
        roomParticipants: { findFirst: findParticipant },
        users: { findFirst: vi.fn().mockResolvedValue({ id: 'guest-id' }) },
        roomInvites: { findFirst: findFirstInvite },
      },
      insert,
    } as unknown as Database;
    const service = new RoomsService(db);

    await expect(service.createInvite('room-id', 'guest-id', 'owner-id')).resolves.toBe(
      existingInvite,
    );

    expect(insert).not.toHaveBeenCalled();
  });

  it('does not invite a user who is already a room member', async () => {
    const findParticipant = vi
      .fn()
      .mockResolvedValueOnce({ role: 'owner' })
      .mockResolvedValueOnce({ role: 'participant' });
    const findFirstInvite = vi.fn();
    const insert = vi.fn();
    const db = {
      query: {
        roomParticipants: { findFirst: findParticipant },
        users: { findFirst: vi.fn().mockResolvedValue({ id: 'guest-id' }) },
        roomInvites: { findFirst: findFirstInvite },
      },
      insert,
    } as unknown as Database;
    const service = new RoomsService(db);

    await expect(service.createInvite('room-id', 'guest-id', 'owner-id')).rejects.toBeInstanceOf(
      BadRequestException,
    );

    expect(findFirstInvite).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
  });
});

describe('RoomsService room chat attachments', () => {
  it('rejects a message without text or attachments', async () => {
    const service = new RoomsService({} as unknown as Database);

    await expect(service.sendRoomMessage('room-id', 'user-id', '  ')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects more than ten message attachments', async () => {
    const service = new RoomsService({} as unknown as Database);

    await expect(
      service.sendRoomMessage(
        'room-id',
        'user-id',
        'files',
        Array.from({ length: 11 }, (_, index) => `file-${index}`),
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});

describe('RoomsService video queue', () => {
  it('rejects adding the currently playing video', async () => {
    const roomQuery = {
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      for: vi.fn().mockResolvedValue([{ id: 'room-id', currentVideoId: 'current-video' }]),
    };
    const transaction = vi.fn((callback) =>
      callback({
        select: vi.fn(() => roomQuery),
        insert: vi.fn(),
      }),
    );
    const db = {
      query: {
        roomParticipants: { findFirst: vi.fn().mockResolvedValue({ role: 'participant' }) },
      },
      transaction,
    } as unknown as Database;
    const service = new RoomsService(db);

    await expect(
      service.addVideoToQueue(
        'room-id',
        'user-id',
        'https://www.youtube.com/watch?v=current-video',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('does not advance if the room video changed before the request was handled', async () => {
    const roomQuery = {
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      for: vi.fn().mockResolvedValue([{ id: 'room-id', currentVideoId: 'new-video' }]),
    };
    const update = vi.fn();
    const transaction = vi.fn((callback) =>
      callback({
        select: vi.fn(() => roomQuery),
        update,
      }),
    );
    const db = {
      query: {
        roomParticipants: { findFirst: vi.fn().mockResolvedValue({ role: 'owner' }) },
      },
      transaction,
    } as unknown as Database;
    const service = new RoomsService(db);

    await expect(service.advanceVideoQueue('room-id', 'owner-id', 'ended-video')).resolves.toBe(
      null,
    );
    expect(update).not.toHaveBeenCalled();
  });

  it('promotes the first queued video and removes it from the queue', async () => {
    const nextVideo = {
      id: 'queue-item-id',
      roomId: 'room-id',
      videoUrl: 'https://youtu.be/next-video',
      videoSource: 'youtube',
      videoId: 'next-video',
      addedBy: 'user-id',
    };
    const lockedRoomQuery = {
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      for: vi.fn().mockResolvedValue([{ id: 'room-id', currentVideoId: 'current-video' }]),
    };
    const queueQuery = {
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue([nextVideo]),
    };
    const returning = vi.fn().mockResolvedValue([{ id: 'room-id' }]);
    const update = vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({ returning }),
      }),
    });
    const deleteWhere = vi.fn().mockResolvedValue([]);
    const deleteMock = vi.fn().mockReturnValue({ where: deleteWhere });
    const transaction = vi.fn((callback) =>
      callback({
        select: vi.fn().mockReturnValueOnce(lockedRoomQuery).mockReturnValueOnce(queueQuery),
        update,
        delete: deleteMock,
      }),
    );
    const db = {
      query: {
        roomParticipants: { findFirst: vi.fn().mockResolvedValue({ role: 'owner' }) },
      },
      transaction,
    } as unknown as Database;
    const service = new RoomsService(db);

    await expect(
      service.advanceVideoQueue('room-id', 'owner-id', 'current-video'),
    ).resolves.toEqual({
      url: nextVideo.videoUrl,
      source: nextVideo.videoSource,
      videoId: nextVideo.videoId,
      autoplay: true,
    });
    expect(update).toHaveBeenCalledOnce();
    expect(deleteMock).toHaveBeenCalledOnce();
  });
});
