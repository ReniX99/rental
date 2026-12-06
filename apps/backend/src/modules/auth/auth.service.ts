import { ConflictException, Injectable } from '@nestjs/common';
import { argon2id, hash } from 'argon2';
import { UsersRepository } from '../users/users.repository';
import type { RegisterUserDto } from './dto/register-user.dto';
import type { RegisteredUserDto } from './dto/registered-user.dto';

@Injectable()
export class AuthService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async register({
    firstName,
    lastName,
    email,
    phone,
    password,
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
}
