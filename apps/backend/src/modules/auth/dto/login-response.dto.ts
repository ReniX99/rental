import type { RegisteredUserDto } from './registered-user.dto';

export interface LoginResponseDto {
  accessToken: string;
  user: Pick<RegisteredUserDto, 'id' | 'firstName' | 'lastName' | 'role'>;
}
