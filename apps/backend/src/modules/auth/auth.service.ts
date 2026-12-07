import { TokenService } from '@nestjs/authentication';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { argon2id, hash, verify } from 'argon2';
import { UserRole } from '../users/entities/user.entity';
import { UsersRepository } from '../users/users.repository';
import type { LoginResponseDto } from './dto/login-response.dto';
import { type LoginDto } from './dto/login.dto';
import type { RegisterUserDto } from './dto/register-user.dto';
import type { RegisteredUserDto } from './dto/registered-user.dto';

@Injectable()
export class AuthService {
  dummyPasswordHash =
    '$argon2id$v=19$m=65536,t=3,p=4$bOKRSBCK2NLC1pNBzt5UFg$S2fPHoBsuf4XDkWn9VHzkAQB+kR6e8HzKUeHVvplhwI';

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly tokens: TokenService,
  ) {}

  async register({
    firstName,
    lastName,
    email,
    phone,
    password,
    role = UserRole.CUSTOMER,
  }: RegisterUserDto): Promise<RegisteredUserDto> {
    if (await this.usersRepository.existsByEmail(email)) {
      throw new ConflictException(
        'Этот адрес электронной почты уже используется.',
      );
    }

    if (await this.usersRepository.existsByPhone(phone)) {
      throw new ConflictException('Этот номер телефона уже используется.');
    }

    const passwordHash = await hash(password, { type: argon2id });

    const user = await this.usersRepository.create({
      firstName,
      lastName,
      email,
      phone,
      passwordHash,
      role,
    });

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  async login({ email, password }: LoginDto): Promise<LoginResponseDto> {
    const user = await this.usersRepository.findByEmailWithPasswordHash(email);
    const isValid = await verify(
      user?.passwordHash ?? this.dummyPasswordHash,
      password,
    );

    if (!user || !isValid) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const { accessToken } = await this.tokens.issue(user.id, {
      method: 'password',
    });

    return {
      accessToken,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }
}
