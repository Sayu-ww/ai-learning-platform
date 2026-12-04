import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { RoleGuard } from '@common/guards/role.guard';
import { Roles, USER_ROLES } from '@common/decorators/roles.decorator';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { WsJwtGuard, type AuthenticatedSocket } from './guards/ws-jwt.guard';
import { RoomsService } from '@modules/rooms/rooms.service';
import { getCorsOrigins } from '../common/utils/cors-origins.util';

@WebSocketGateway({
  cors: {
    origin: getCorsOrigins(),
    credentials: true,
  },
})
@UseGuards(WsJwtGuard, RoleGuard)
@Roles(...USER_ROLES)
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userSockets: Map<string, Set<string>> = new Map();

  constructor(
    private roomsService: RoomsService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    // @UseGuards(WsJwtGuard) only applies to @SubscribeMessage handlers — the
    // connection event bypasses the guard pipeline, so authenticate here.
    const token = client.handshake?.auth?.token;
    if (!token) {
      console.warn('WebSocket connection attempt without token', {
        socketId: client.id,
      });
      client.disconnect(true);
      return;
    }

    try {
      const payload = this.jwtService.verify<{ sub: string }>(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });
      client.userId = payload.sub;
    } catch (error) {
      console.warn('WebSocket connection rejected: invalid token', {
        socketId: client.id,
      });
      client.disconnect(true);
      return;
    }

    const userId = client.userId;

    if (!userId) {
      console.warn('Client connection rejected: no userId after guard', {
        socketId: client.id,
      });
      client.disconnect(true);
      return;
    }

    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    this.userSockets.get(userId)!.add(client.id);

    console.log(`Client connected: ${client.id}, User: ${userId}`);
  }

  async handleDisconnect(client: AuthenticatedSocket) {
    const userId = client.userId;

    if (userId && this.userSockets.has(userId)) {
      this.userSockets.get(userId)!.delete(client.id);
      if (this.userSockets.get(userId)!.size === 0) {
        this.userSockets.delete(userId);
      }
    }

    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('room:join')
  async handleJoinRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    try {
      const { roomId } = data;
      const userId = client.userId;

      if (!roomId) {
        console.error('room:join called without roomId');
        return { error: 'Room ID is required' };
      }

      const isParticipant = await this.roomsService.isParticipant(roomId, userId);

      if (!isParticipant) {
        console.warn(`User ${userId} tried to join room ${roomId} but is not a participant`);
        return { error: 'Not a participant of this room' };
      }

      await client.join(roomId);
      console.log(`User ${userId} joined room ${roomId} via socket`);

      const participants = await this.roomsService.getParticipants(roomId, userId);

      client.to(roomId).emit('room:user-joined', {
        userId,
        timestamp: new Date(),
      });

      return {
        success: true,
        participants,
      };
    } catch (error) {
      console.error('Error in room:join:', error);
      return { error: 'Failed to join room' };
    }
  }

  @SubscribeMessage('room:leave')
  async handleLeaveRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    const { roomId } = data;
    const userId = client.userId;

    await client.leave(roomId);

    client.to(roomId).emit('room:user-left', {
      userId,
      timestamp: new Date(),
    });

    return { success: true };
  }

  @SubscribeMessage('room:message')
  async handleRoomMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; content: string },
  ) {
    try {
      const { roomId, content } = data;
      const userId = client.userId;

      if (!roomId || !content) {
        return { error: 'Room ID and message content are required' };
      }

      const message = await this.roomsService.sendRoomMessage(roomId, userId, content);

      await this.notifyRoomUpdate(roomId, 'room:messages-updated', { roomId });

      return { success: true, message };
    } catch (error) {
      console.error('Error in room:message:', error);
      return { error: 'Failed to send message' };
    }
  }

  async notifyRoomUpdate(roomId: string, event: string, data: any) {
    this.server.to(roomId).emit(event, data);
  }

  async notifyUser(userId: string, event: string, data: any) {
    const sockets = this.userSockets.get(userId);
    if (sockets) {
      sockets.forEach((socketId) => {
        this.server.to(socketId).emit(event, data);
      });
    }
  }
}
