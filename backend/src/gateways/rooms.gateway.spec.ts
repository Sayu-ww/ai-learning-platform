import { describe, expect, it, vi } from 'vitest';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import { RoomsService } from '@modules/rooms/rooms.service';
import { WsJwtGuard, type AuthenticatedSocket } from './guards/ws-jwt.guard';
import { RoomsGateway } from './rooms.gateway';

describe('RoomsGateway', () => {
  it('authenticates the socket with its role before accepting events', async () => {
    const jwtService = {
      verify: vi.fn().mockReturnValue({
        sub: 'user-1',
        role: 'student',
      }),
    };
    const configService = { get: vi.fn().mockReturnValue('secret') };
    const wsJwtGuard = new WsJwtGuard(
      jwtService as unknown as JwtService,
      configService as unknown as ConfigService,
    );
    const gateway = new RoomsGateway({} as RoomsService, wsJwtGuard);
    const client = {
      id: 'socket-1',
      handshake: { auth: { token: 'valid-token' } },
      disconnect: vi.fn(),
    } as unknown as AuthenticatedSocket;

    await gateway.handleConnection(client);

    expect(client.userId).toBe('user-1');
    expect(client.role).toBe('student');
    expect(client.disconnect).not.toHaveBeenCalled();
  });
});
