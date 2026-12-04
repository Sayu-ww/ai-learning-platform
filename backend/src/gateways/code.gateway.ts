import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { UseGuards } from '@nestjs/common';
import { RoleGuard } from '@common/guards/role.guard';
import { Roles, USER_ROLES } from '@common/decorators/roles.decorator';
import { Server, Socket } from 'socket.io';
import * as Y from 'yjs';
import { RoomsService } from '@modules/rooms/rooms.service';
import { getCorsOrigins } from '../common/utils/cors-origins.util';
import { WsJwtGuard } from './guards/ws-jwt.guard';

interface AuthenticatedSocket extends Socket {
  userId: string;
}

interface CodeUpdatePayload {
  roomId: string;
  update: string;
}

export const MAX_UPDATE_BYTES = 256 * 1024;

@WebSocketGateway({
  cors: {
    origin: getCorsOrigins(),
    credentials: true,
  },
})
@UseGuards(WsJwtGuard, RoleGuard)
@Roles(...USER_ROLES)
export class CodeGateway {
  @WebSocketServer()
  server: Server;

  private readonly roomDocuments = new Map<string, Y.Doc>();

  constructor(private readonly roomsService: RoomsService) {}

  @SubscribeMessage('code:sync-request')
  async handleSyncRequest(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    if (!(await this.isCodeToolEnabled(data?.roomId, client.userId))) {
      return { error: 'Code editor is not available in this room' };
    }

    if (typeof client.join === 'function') await client.join(data.roomId);
    const document = this.getRoomDocument(data.roomId);
    client.emit('code:sync', {
      roomId: data.roomId,
      update: Buffer.from(Y.encodeStateAsUpdate(document)).toString('base64'),
    });
    return { success: true };
  }

  @SubscribeMessage('code:update')
  async handleUpdate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: CodeUpdatePayload,
  ) {
    if (!(await this.isCodeToolEnabled(data?.roomId, client.userId))) {
      return { error: 'Code editor is not available in this room' };
    }
    if (typeof data.update !== 'string' || data.update.length > MAX_UPDATE_BYTES * 2) {
      return { error: 'Invalid code update' };
    }

    const update = Buffer.from(data.update, 'base64');
    if (!update.length || update.length > MAX_UPDATE_BYTES) {
      return { error: 'Code update is too large' };
    }

    try {
      Y.applyUpdate(this.getRoomDocument(data.roomId), update, client.userId);
    } catch {
      return { error: 'Invalid code update' };
    }

    if (typeof client.join === 'function') await client.join(data.roomId);

    client.to(data.roomId).emit('code:update', { roomId: data.roomId, update: data.update });
    return { success: true };
  }

  private async isCodeToolEnabled(roomId: string | undefined, userId: string) {
    return Boolean(roomId && (await this.roomsService.isRoomToolEnabled(roomId, userId, 'code')));
  }

  private getRoomDocument(roomId: string) {
    let document = this.roomDocuments.get(roomId);
    if (!document) {
      document = new Y.Doc();
      this.roomDocuments.set(roomId, document);
    }
    return document;
  }
}
