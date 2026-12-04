import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '@common/types/authenticated-request';
import { ROLES_METADATA_KEY, USER_ROLES, type UserRole } from '../decorators/roles.decorator';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles =
      this.reflector.getAllAndOverride<UserRole[]>(ROLES_METADATA_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? USER_ROLES;
    const role =
      context.getType() === 'http'
        ? context.switchToHttp().getRequest<AuthenticatedRequest>().user?.role
        : context.switchToWs().getClient<{ role?: string }>().role;

    return roles.includes(role as UserRole);
  }
}
