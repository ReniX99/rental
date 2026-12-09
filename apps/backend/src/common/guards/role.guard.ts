import { AuthenticationGuard } from '@nestjs/authentication';
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { User } from '../../modules/users/entities/user.entity';
import {
  RequiredRole,
  RequiresAuthentication,
} from '../decorators/roles.decorator';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authentication: AuthenticationGuard,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    const role = this.reflector.getAllAndOverride(RequiredRole, targets);
    const requiresAuthentication = this.reflector.getAllAndOverride(
      RequiresAuthentication,
      targets,
    );

    if (role === undefined && !requiresAuthentication) {
      return true;
    }

    const authenticated = await this.authentication.canActivate(context);
    const { user } = context
      .switchToHttp()
      .getRequest<{ user?: User | null }>();

    if (!authenticated || !user) {
      throw new UnauthorizedException();
    }

    return role === undefined || user.role === role;
  }
}
