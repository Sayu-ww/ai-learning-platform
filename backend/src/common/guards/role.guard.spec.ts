import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import { RoleGuard } from './role.guard';

function createContext(role?: string) {
  return {
    getHandler: vi.fn(),
    getClass: vi.fn(),
    getType: vi.fn().mockReturnValue('http'),
    switchToHttp: () => ({ getRequest: () => ({ user: role ? { role } : undefined }) }),
  } as unknown as ExecutionContext;
}

describe('RoleGuard', () => {
  it('allows a role in the route policy', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(['student', 'teacher']),
    } as unknown as Reflector;
    const guard = new RoleGuard(reflector);

    expect(guard.canActivate(createContext('teacher'))).toBe(true);
  });

  it('rejects a role outside the route policy', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(['admin']),
    } as unknown as Reflector;
    const guard = new RoleGuard(reflector);

    expect(guard.canActivate(createContext('student'))).toBe(false);
  });

  it('rejects requests without a user role', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(undefined),
    } as unknown as Reflector;
    const guard = new RoleGuard(reflector);

    expect(guard.canActivate(createContext())).toBe(false);
  });

  it('reads the role from an authenticated WebSocket client', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(['student', 'teacher']),
    } as unknown as Reflector;
    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      getType: vi.fn().mockReturnValue('ws'),
      switchToWs: () => ({ getClient: () => ({ role: 'teacher' }) }),
    } as unknown as ExecutionContext;

    expect(new RoleGuard(reflector).canActivate(context)).toBe(true);
  });
});
