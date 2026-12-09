import { AuthenticationModule } from '@nestjs/authentication';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { RoleGuard } from '../../common/guards/role.guard';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthProvider } from './providers/jwt-auth.provider';

@Module({
  imports: [
    UsersModule,
    AuthenticationModule.forRootAsync({
      isGlobal: false,
      globalGuard: false,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        accessToken: {
          key: config.getOrThrow<string>('JWT_SECRET'),
          ttl: '7d',
        },
        refreshToken: false,
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtAuthProvider,
    { provide: APP_GUARD, useClass: RoleGuard },
  ],
})
export class AuthModule {}
