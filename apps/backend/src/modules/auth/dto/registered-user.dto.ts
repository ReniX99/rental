import type { UserRole } from '../../users/entities/user.entity';

export interface RegisteredUserDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: Date;
}
