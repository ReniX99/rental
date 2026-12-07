import type { User } from '../entities/user.entity';

export type NewUser = Pick<
  User,
  'firstName' | 'lastName' | 'email' | 'phone' | 'passwordHash' | 'role'
>;
