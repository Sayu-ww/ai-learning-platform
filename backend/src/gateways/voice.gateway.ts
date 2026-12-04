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

@WebSocketGateway({
  cors: {
    origin: getCorsOrigins(),
    credentials: true,
  },
})
@UseGuards(WsJwtGuard, RoleGuard)
@Roles(...USER_ROLES)
export class VoiceGateway {
  @WebSocketServer()
  server: Server;

  constructor(private roomsService: RoomsService) {}

  @SubscribeMessage('voice:join')
  async handleJoinVoice(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; userName: string },
  ) {
    const { roomId, userName } = data;
    const userId = client.userId;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, userId, 'voice');
    if (!enabled) {
      return { error: 'Voice chat is not available in this room' };
    }

    // Join voice room
    const voiceRoomId = `voice:${roomId}`;
    client.join(voiceRoomId);

    // Notify others that user joined
    client.to(voiceRoomId).emit('voice:user-joined', { userId, userName });

    return { success: true };
  }

  @SubscribeMessage('voice:leave')
  async handleLeaveVoice(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    const { roomId } = data;
    const userId = client.userId;
    const voiceRoomId = `voice:${roomId}`;

    if (!(await this.roomsService.isRoomToolEnabled(roomId, userId, 'voice'))) {
      return { error: 'Voice chat is not available in this room' };
    }

    // Leave voice room
    client.leave(voiceRoomId);

    // Notify others that user left
    client.to(voiceRoomId).emit('voice:user-left', { userId });

    return { success: true };
  }

  @SubscribeMessage('voice:offer')
  async handleOffer(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; to: string; offer: RTCSessionDescriptionInit },
  ) {
    const { roomId, to, offer } = data;
    const userId = client.userId;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, userId, 'voice');
    if (!enabled) {
      return { error: 'Voice chat is not available in this room' };
    }

    // Forward offer to specific user
    this.server.to(`voice:${roomId}`).emit('voice:offer', { from: userId, offer });

    return { success: true };
  }

  @SubscribeMessage('voice:answer')
  async handleAnswer(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; to: string; answer: RTCSessionDescriptionInit },
  ) {
    const { roomId, to, answer } = data;
    const userId = client.userId;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, userId, 'voice');
    if (!enabled) {
      return { error: 'Voice chat is not available in this room' };
    }

    // Forward answer to specific user
    this.server.to(`voice:${roomId}`).emit('voice:answer', { from: userId, answer });

    return { success: true };
  }

  @SubscribeMessage('voice:ice-candidate')
  async handleIceCandidate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; to: string; candidate: RTCIceCandidateInit },
  ) {
    const { roomId, to, candidate } = data;
    const userId = client.userId;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, userId, 'voice');
    if (!enabled) {
      return { error: 'Voice chat is not available in this room' };
    }

    // Forward ICE candidate to specific user
    this.server.to(`voice:${roomId}`).emit('voice:ice-candidate', { from: userId, candidate });

    return { success: true };
  }

  @SubscribeMessage('voice:speaking')
  async handleSpeaking(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; isSpeaking: boolean },
  ) {
    const { roomId, isSpeaking } = data;
    const userId = client.userId;
    const voiceRoomId = `voice:${roomId}`;

    if (!(await this.roomsService.isRoomToolEnabled(roomId, userId, 'voice'))) {
      return { error: 'Voice chat is not available in this room' };
    }

    // Broadcast speaking status to all other users
    client.to(voiceRoomId).emit('voice:speaking', { userId, isSpeaking });

    return { success: true };
  }

  @SubscribeMessage('voice:mute')
  async handleMute(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; isMuted: boolean },
  ) {
    const { roomId, isMuted } = data;
    const userId = client.userId;
    const voiceRoomId = `voice:${roomId}`;

    if (!(await this.roomsService.isRoomToolEnabled(roomId, userId, 'voice'))) {
      return { error: 'Voice chat is not available in this room' };
    }

    // Broadcast mute status to all other users
    client.to(voiceRoomId).emit('voice:mute', { userId, isMuted });

    return { success: true };
  }
}
