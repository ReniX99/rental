import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { isUUID } from 'class-validator';
import type { User } from '../../users/entities/user.entity';
import { UsersRepository } from '../../users/users.repository';

@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<User> {
  constructor(
    private readonly users: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  protected validate({ sub }: JwtClaims): Promise<User | null> | null {
    return typeof sub === 'string' && isUUID(sub)
      ? this.users.findById(sub)
      : null;
  }
}
