import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service';

vi.mock('bcrypt', () => ({
  hash: vi.fn().mockResolvedValue('hashed-password'),
  compare: vi.fn().mockResolvedValue(true),
}));

const guestUser = {
  id: 'guest-id',
  email: 'guest@guest.invalid',
  role: 'student',
  isGuest: true,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
};

function createService(usersOverrides: Record<string, unknown> = {}) {
  const usersService = {
    create: vi.fn().mockResolvedValue(guestUser),
    createProfile: vi.fn().mockResolvedValue({ displayName: 'Alex' }),
    getProfile: vi.fn().mockResolvedValue({ displayName: 'Alex' }),
    createRefreshToken: vi.fn().mockResolvedValue(undefined),
    findById: vi.fn().mockResolvedValue(guestUser),
    findByEmail: vi.fn().mockResolvedValue(undefined),
    update: vi.fn().mockResolvedValue({ ...guestUser, isGuest: false, email: 'alex@example.com' }),
    delete: vi.fn().mockResolvedValue(undefined),
    ...usersOverrides,
  };
  const jwtService = { signAsync: vi.fn().mockResolvedValue('signed-token') };
  const configService = { get: vi.fn((_key: string, fallback?: string) => fallback ?? 'secret') };
  const organizationsService = {
    previewJoinCode: vi.fn().mockResolvedValue({ branch: { id: 'branch-id' } }),
    join: vi.fn().mockResolvedValue({
      status: 'active',
      organization: { id: 'org-id', name: 'Org' },
      branch: { id: 'branch-id', name: 'Branch' },
    }),
  };
  const service = new AuthService(
    usersService as never,
    jwtService as never,
    configService as never,
    organizationsService as never,
  );
  return { service, usersService, organizationsService };
}

describe('AuthService guest identity', () => {
  it('creates a guest account from a join code and retains an account-linkable user identity', async () => {
    const { service, usersService, organizationsService } = createService();

    const result = await service.guestEntry('join-code', '  Alex  ');

    expect(usersService.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'student', isGuest: true }),
    );
    expect(usersService.createProfile).toHaveBeenCalledWith(
      'guest-id',
      expect.objectContaining({ displayName: 'Alex' }),
    );
    expect(organizationsService.join).toHaveBeenCalledWith('guest-id', 'join-code');
    expect(result.user).toMatchObject({ id: 'guest-id', isGuest: true });
    expect(result.membership.status).toBe('active');
  });

  it('links the same guest user row to an email account without changing its identity', async () => {
    const { service, usersService } = createService();

    const result = await service.linkGuest('guest-id', '  Alex@Example.com ', 'password123');

    expect(usersService.update).toHaveBeenCalledWith(
      'guest-id',
      expect.objectContaining({ email: 'alex@example.com', isGuest: false }),
    );
    expect(result.user).toMatchObject({ id: 'guest-id', email: 'alex@example.com', isGuest: false });
  });

  it('does not link a non-guest account', async () => {
    const { service } = createService({
      findById: vi.fn().mockResolvedValue({ ...guestUser, isGuest: false }),
    });

    await expect(service.linkGuest('user-id', 'alex@example.com', 'password123')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
