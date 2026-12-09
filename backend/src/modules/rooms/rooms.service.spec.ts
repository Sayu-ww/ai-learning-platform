import { BadRequestException, ForbiddenException } from '@nestjs/common';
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
        rooms: { findFirst: vi.fn().mockResolvedValue({ branchId: null }) },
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
        rooms: { findFirst: vi.fn().mockResolvedValue({ branchId: null }) },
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

describe('RoomsService guest admission', () => {
  it('rejects a guest from a private room that does not allow guest participants', async () => {
    const db = {
      query: {
        rooms: {
          findFirst: vi.fn().mockResolvedValue({
            id: 'room-id',
            type: 'private',
            allowGuests: false,
          }),
        },
        users: { findFirst: vi.fn().mockResolvedValue({ isGuest: true }) },
      },
    } as unknown as Database;
    const service = new RoomsService(db);

    await expect(service.joinRoom('room-id', 'guest-id')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('allows guests to join public rooms without a separate guest flag', async () => {
    const room = {
      id: 'room-id',
      type: 'public',
      branchId: null,
      allowGuests: false,
    };
    const findParticipant = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce({ id: 'participant-id', userId: 'guest-id' });
    const insertValues = vi.fn().mockResolvedValue([]);
    const db = {
      query: {
        rooms: { findFirst: vi.fn().mockResolvedValue(room) },
        users: { findFirst: vi.fn().mockResolvedValue({ isGuest: true }) },
        roomParticipants: { findFirst: findParticipant },
      },
      insert: vi.fn(() => ({ values: insertValues })),
    } as unknown as Database;
    const service = new RoomsService(db);

    await expect(service.joinRoom('room-id', 'guest-id')).resolves.toEqual(room);
    await expect(service.isParticipant('room-id', 'guest-id')).resolves.toBe(true);
    expect(insertValues).toHaveBeenCalledWith({
      roomId: 'room-id',
      userId: 'guest-id',
      role: 'participant',
    });
  });
});

describe('RoomsService private room access', () => {
  it('rejects a non-participant from reading a private room', async () => {
    const db = {
      query: {
        rooms: {
          findFirst: vi.fn().mockResolvedValue({
            id: 'room-id',
            type: 'private',
            branchId: null,
            allowGuests: true,
          }),
        },
        roomParticipants: { findFirst: vi.fn().mockResolvedValue(undefined) },
      },
    } as unknown as Database;
    const service = new RoomsService(db);

    await expect(service.findById('room-id', 'outsider-id')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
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
        rooms: { findFirst: vi.fn().mockResolvedValue({ branchId: null }) },
        users: { findFirst: vi.fn().mockResolvedValue({ role: 'teacher', isGuest: false }) },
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
        rooms: { findFirst: vi.fn().mockResolvedValue({ branchId: null }) },
        users: { findFirst: vi.fn().mockResolvedValue({ role: 'teacher', isGuest: false }) },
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
        rooms: { findFirst: vi.fn().mockResolvedValue({ branchId: null }) },
        users: { findFirst: vi.fn().mockResolvedValue({ role: 'teacher', isGuest: false }) },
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

describe('RoomsService organization room tools', () => {
  it.each([
    { user: { role: 'student', isGuest: true }, branchId: null, allowed: false },
    { user: { role: 'student', isGuest: false }, branchId: null, allowed: false },
    { user: { role: 'teacher', isGuest: false }, branchId: null, allowed: true },
  ])(
    'restricts queue access by account role and guest status',
    async ({ user, branchId, allowed }) => {
      const db = {
        query: {
          roomParticipants: { findFirst: vi.fn().mockResolvedValue({ role: 'participant' }) },
          rooms: { findFirst: vi.fn().mockResolvedValue({ branchId }) },
          users: { findFirst: vi.fn().mockResolvedValue(user) },
        },
      } as unknown as Database;
      const service = new RoomsService(db);
      vi.spyOn(service, 'isParticipant').mockResolvedValue(true);

      await expect(service.isRoomToolEnabled('room-id', 'user-id', 'queue')).resolves.toBe(allowed);
    },
  );

  it('allows organization teachers to use the queue even when their account role is student', async () => {
    const limit = vi
      .fn()
      .mockResolvedValueOnce([{ organizationId: 'organization-id' }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ role: 'teacher' }]);
    const where = vi.fn(() => ({ limit }));
    const from = vi.fn(() => ({ where }));
    const db = {
      query: {
        roomParticipants: { findFirst: vi.fn().mockResolvedValue({ role: 'participant' }) },
        rooms: { findFirst: vi.fn().mockResolvedValue({ branchId: 'branch-id' }) },
        users: { findFirst: vi.fn().mockResolvedValue({ role: 'student', isGuest: false }) },
        organizationBranches: {
          findFirst: vi.fn().mockResolvedValue({ enabledTools: ['queue'] }),
        },
      },
      select: vi.fn(() => ({ from })),
    } as unknown as Database;
    const service = new RoomsService(db);
    vi.spyOn(service, 'isParticipant').mockResolvedValue(true);

    await expect(service.isRoomToolEnabled('room-id', 'teacher-id', 'queue')).resolves.toBe(true);
  });

  it('does not expose room tools disabled by the branch policy', async () => {
    const limit = vi
      .fn()
      .mockResolvedValueOnce([{ organizationId: 'organization-id' }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ role: 'student' }]);
    const where = vi.fn(() => ({ limit }));
    const from = vi.fn(() => ({ where }));
    const db = {
      select: vi.fn(() => ({ from })),
      query: {
        roomParticipants: { findFirst: vi.fn().mockResolvedValue({ role: 'participant' }) },
        rooms: { findFirst: vi.fn().mockResolvedValue({ branchId: 'branch-id' }) },
        users: { findFirst: vi.fn().mockResolvedValue({ isGuest: false }) },
        organizationBranches: {
          findFirst: vi.fn().mockResolvedValue({ enabledTools: ['video'] }),
        },
      },
    } as unknown as Database;
    const service = new RoomsService(db);

    await expect(service.isRoomToolEnabled('room-id', 'student-id', 'whiteboard')).resolves.toBe(
      false,
    );
    expect(db.query.organizationBranches.findFirst).toHaveBeenCalledOnce();
  });
});
