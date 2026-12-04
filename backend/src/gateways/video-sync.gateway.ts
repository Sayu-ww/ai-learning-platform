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
import { VideoSyncService } from '@modules/videos/video-sync.service';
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
export class VideoSyncGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    private videoSyncService: VideoSyncService,
    private roomsService: RoomsService,
  ) {}

  @SubscribeMessage('video:play')
  async handlePlay(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; time: number },
  ) {
    const { roomId, time } = data;
    const userId = client.userId;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, userId, 'video');
    if (!enabled) {
      return { error: 'Video is not available in this room' };
    }

    try {
      const state = await this.videoSyncService.updatePlayState(roomId, userId, true, time);

      if (state.mode === 'synchronized') {
        // Broadcast to all OTHER clients in the room (excluding sender)
        client.to(roomId).emit('video:state-changed', {
          isPlaying: true,
          currentTime: time,
          isSynchronized: true,
        });
      }

      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('video:pause')
  async handlePause(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; time: number },
  ) {
    const { roomId, time } = data;
    const userId = client.userId;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, userId, 'video');
    if (!enabled) {
      return { error: 'Video is not available in this room' };
    }

    try {
      const state = await this.videoSyncService.updatePlayState(roomId, userId, false, time);

      if (state.mode === 'synchronized') {
        // Broadcast to all OTHER clients in the room (excluding sender)
        client.to(roomId).emit('video:state-changed', {
          isPlaying: false,
          currentTime: time,
          isSynchronized: true,
        });
      }

      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('video:seek')
  async handleSeek(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; time: number },
  ) {
    const { roomId, time } = data;
    const userId = client.userId;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, userId, 'video');
    if (!enabled) {
      return { error: 'Video is not available in this room' };
    }

    try {
      const state = await this.videoSyncService.seekTo(roomId, userId, time);

      if (state.mode === 'synchronized') {
        // Broadcast to all OTHER clients in the room (excluding sender)
        client.to(roomId).emit('video:seek-to', { time });
      }

      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('video:gather-all')
  async handleGatherAll(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; time: number },
  ) {
    const { roomId, time } = data;
    const userId = client.userId;

    if (!(await this.roomsService.isRoomToolEnabled(roomId, userId, 'video'))) {
      return { error: 'Video is not available in this room' };
    }

    try {
      // This will throw ForbiddenException if user is not admin
      const state = await this.videoSyncService.enableSync(roomId, userId, time);

      // Broadcast to ALL clients in the room (including sender)
      this.server.to(roomId).emit('video:seek-to', { time });
      this.server.to(roomId).emit('video:sync-enabled', {
        currentTime: time,
        isPlaying: state.isPlaying,
      });

      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('video:pause-all')
  async handlePauseAll(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    const { roomId } = data;
    const userId = client.userId;

    if (!(await this.roomsService.isRoomToolEnabled(roomId, userId, 'video'))) {
      return { error: 'Video is not available in this room' };
    }

    try {
      await this.videoSyncService.ensureCanControl(roomId, userId);

      // Get current state first to check time
      const state = await this.videoSyncService.getSyncState(roomId);

      // This will throw ForbiddenException if user is not admin
      await this.videoSyncService.updatePlayState(
        roomId,
        userId,
        false,
        state.currentTime ?? undefined,
      );

      // Broadcast to ALL clients in the room (including sender)
      this.server.to(roomId).emit('video:state-changed', {
        isPlaying: false,
        currentTime: state.currentTime,
        isSynchronized: state.mode === 'synchronized',
      });

      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('video:sync-disable')
  async handleSyncDisable(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    const { roomId } = data;
    const userId = client.userId;

    if (!(await this.roomsService.isRoomToolEnabled(roomId, userId, 'video'))) {
      return { error: 'Video is not available in this room' };
    }

    try {
      // This will throw ForbiddenException if user is not admin
      await this.videoSyncService.disableSync(roomId, userId);

      // Broadcast to ALL clients in the room (including sender)
      this.server.to(roomId).emit('video:sync-disabled');

      return { success: true };
    } catch (error) {
      return { error: error.message };
    }
  }

  @SubscribeMessage('video:get-state')
  async handleGetState(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string },
  ) {
    const { roomId } = data;

    const enabled = await this.roomsService.isRoomToolEnabled(roomId, client.userId, 'video');
    if (!enabled) {
      return { error: 'Video is not available in this room' };
    }

    const state = await this.videoSyncService.getSyncState(roomId);

    return {
      mode: state.mode,
      currentTime: state.currentTime,
      isPlaying: state.isPlaying,
    };
  }

  @SubscribeMessage('video:ended')
  async handleVideoEnded(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; videoId: string },
  ) {
    try {
      const video = await this.roomsService.advanceVideoQueue(
        data.roomId,
        client.userId,
        data.videoId,
      );
      if (!video) {
        return { success: true, advanced: false };
      }

      this.server.to(data.roomId).emit('room:video-changed', {
        videoUrl: video.url,
        videoSource: video.source,
        videoId: video.videoId,
        autoplay: true,
        changedBy: client.userId,
      });
      this.server.to(data.roomId).emit('room:video-queue-updated', { roomId: data.roomId });

      return { success: true, advanced: true };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Could not advance video queue' };
    }
  }
}
