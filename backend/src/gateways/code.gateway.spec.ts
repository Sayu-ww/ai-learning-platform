import { describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { RoomsService } from '@modules/rooms/rooms.service';
import { CodeGateway } from './code.gateway';

describe('CodeGateway', () => {
  it('rejects sync requests from non-participants', async () => {
    const roomsService = { isRoomToolEnabled: vi.fn().mockResolvedValue(false) };
    const gateway = new CodeGateway(roomsService as unknown as RoomsService);
    const client = { userId: 'outsider', emit: vi.fn() };

    await expect(gateway.handleSyncRequest(client as never, { roomId: 'room-1' })).resolves.toEqual(
      {
        error: 'Code editor is not available in this room',
      },
    );
    expect(client.emit).not.toHaveBeenCalled();
  });

  it('relays updates and returns the merged document to later sync requests', async () => {
    const roomsService = { isRoomToolEnabled: vi.fn().mockResolvedValue(true) };
    const gateway = new CodeGateway(roomsService as unknown as RoomsService);
    const roomBroadcast = { emit: vi.fn() };
    const client = {
      userId: 'participant-1',
      emit: vi.fn(),
      to: vi.fn(() => roomBroadcast),
    };
    const localDocument = new Y.Doc();
    localDocument.getText('source').insert(0, 'const answer = 42;');
    const update = Buffer.from(Y.encodeStateAsUpdate(localDocument)).toString('base64');

    await expect(
      gateway.handleUpdate(client as never, { roomId: 'room-1', update }),
    ).resolves.toEqual({ success: true });
    expect(roomBroadcast.emit).toHaveBeenCalledWith('code:update', { roomId: 'room-1', update });

    await gateway.handleSyncRequest(client as never, { roomId: 'room-1' });
    const syncPayload = client.emit.mock.calls.at(-1)?.[1] as {
      roomId: string;
      update: string;
    };
    const syncedDocument = new Y.Doc();
    Y.applyUpdate(syncedDocument, Buffer.from(syncPayload.update, 'base64'));

    expect(syncPayload.roomId).toBe('room-1');
    expect(syncedDocument.getText('source').toString()).toBe('const answer = 42;');
  });
});
