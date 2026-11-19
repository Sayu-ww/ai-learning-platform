import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from './guards/ws-jwt.guard';
import { RoomsService } from '@modules/rooms/rooms.service';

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

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  },
})
@UseGuards(WsJwtGuard)
export class BoardGateway {
  @WebSocketServer()
  server: Server;

  constructor(private roomsService: RoomsService) {}

  @SubscribeMessage('board:draw')
  async handleDraw(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; action: DrawAction },
  ) {
    const { roomId, action } = data;
    const userId = client.userId;

    const isParticipant = await this.roomsService.isParticipant(roomId, userId);
    if (!isParticipant) {
      return { error: 'Not a participant' };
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

    const isParticipant = await this.roomsService.isParticipant(roomId, userId);
    if (!isParticipant) {
      return { error: 'Not a participant' };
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

    const isParticipant = await this.roomsService.isParticipant(roomId, userId);
    if (!isParticipant) {
      return { error: 'Not a participant' };
    }

    // Broadcast cursor position to all OTHER clients
    client.to(roomId).emit('board:cursor-move', { userId, x, y });

    return { success: true };
  }
}
