import { Reflector } from '@nestjs/core';
import { UserRole } from '../../modules/users/entities/user.entity';

export const RequiredRole = Reflector.createDecorator<UserRole>();
export const RequiresAuthentication = Reflector.createDecorator<boolean>();

export const IsAuthenticated = () => RequiresAuthentication(true);
export const IsAdmin = () => RequiredRole(UserRole.ADMIN);
export const IsOrganizationOwner = () =>
  RequiredRole(UserRole.ORGANIZATION_OWNER);
export const IsCustomer = () => RequiredRole(UserRole.CUSTOMER);
