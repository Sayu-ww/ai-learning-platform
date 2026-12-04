import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { RoleGuard } from '@common/guards/role.guard';
import { Roles, USER_ROLES } from '@common/decorators/roles.decorator';
import { WsJwtGuard } from './guards/ws-jwt.guard';
import { RoomsService } from '@modules/rooms/rooms.service';
import { getCorsOrigins } from '../common/utils/cors-origins.util';

interface AuthenticatedSocket extends Socket {
  userId: string;
  id: string;
}

interface Point {
  x: number;
  y: number;
}

interface DrawAction {
  id: string;
  type: 'path' | 'line' | 'rectangle' | 'circle' | 'text';
  points?: Point[];
  start?: Point;
  end?: Point;
  text?: string;
  color: string;
  width: number;
  userId: string;
}

interface BoardScene {
  elements: unknown[];
  files: Record<string, unknown>;
}

@WebSocketGateway({
  cors: {
    origin: getCorsOrigins(),
    credentials: true,
  },
})
@UseGuards(WsJwtGuard, RoleGuard)
@Roles(...USER_ROLES)
export class BoardGateway {
  @WebSocketServer()
  server: Server;

  private readonly roomScenes = new Map<string, BoardScene>();

  constructor(private roomsService: RoomsService) {}

  @SubscribeMessage('board:sync-request')
  async handleSyncRequest(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    const { roomId } = data;
    if (
      !roomId ||
      !(await this.roomsService.isRoomToolEnabled(roomId, client.userId, 'whiteboard'))
    ) {
      return { error: 'Whiteboard is not available in this room' };
    }

    const scene = this.roomScenes.get(roomId);
    client.emit('board:scene', {
      roomId,
      elements: scene?.elements ?? [],
      files: scene?.files ?? {},
      hasScene: Boolean(scene),
    });
    return { success: true };
  }

  @SubscribeMessage('board:scene')
  async handleScene(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; elements: unknown[]; files: Record<string, unknown> },
  ) {
    const { roomId, elements, files } = data;
    if (
      !roomId ||
      !(await this.roomsService.isRoomToolEnabled(roomId, client.userId, 'whiteboard'))
    ) {
      return { error: 'Whiteboard is not available in this room' };
    }
    if (
      !Array.isArray(elements) ||
      elements.length > 10_000 ||
      !files ||
      typeof files !== 'object'
    ) {
      return { error: 'Invalid board scene' };
    }

    const scene = { elements, files };
    if (Buffer.byteLength(JSON.stringify(scene), 'utf8') > 900_000) {
      return { error: 'Board scene is too large to sync' };
    }

    this.roomScenes.set(roomId, scene);
    client.to(roomId).emit('board:scene', { roomId, ...scene, hasScene: true });
    return { success: true };
  }

  @SubscribeMessage('board:draw')
  async handleDraw(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; action: DrawAction },
  ) {
    const { roomId, action } = data;
    const userId = client.userId;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, userId, 'whiteboard');
    if (!enabled) {
      return { error: 'Whiteboard is not available in this room' };
    }

    // Broadcast to all OTHER clients in the room (excluding sender)
    client.to(roomId).emit('board:draw', { action });

    return { success: true };
  }

  @SubscribeMessage('board:clear')
  async handleClear(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    const { roomId } = data;
    const userId = client.userId;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, userId, 'whiteboard');
    if (!enabled) {
      return { error: 'Whiteboard is not available in this room' };
    }

    // Broadcast to all OTHER clients in the room (excluding sender)
    client.to(roomId).emit('board:clear');

    return { success: true };
  }

  @SubscribeMessage('board:cursor-move')
  async handleCursorMove(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; x: number; y: number },
  ) {
    const { roomId, x, y } = data;
    const userId = client.userId;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, userId, 'whiteboard');
    if (!enabled) {
      return { error: 'Whiteboard is not available in this room' };
    }

    // Broadcast cursor position to all OTHER clients
    client.to(roomId).emit('board:cursor-move', { userId, x, y });

    return { success: true };
  }
}
