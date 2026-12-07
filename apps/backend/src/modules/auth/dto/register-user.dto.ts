import { Transform } from 'class-transformer';
import { IsEmail, IsIn, Matches } from 'class-validator';
import { trimString } from '../../../shared/validation/trim-string';
import { UserRole } from '../../users/entities/user.entity';
import { Optional } from '@nestjs/common';

export class RegisterUserDto {
  @Transform(trimString)
  @Matches(/^[^\0]{1,100}$/u, {
    message: 'Длина имени не может превышать 100 символов',
  })
  firstName: string;

  @Transform(trimString)
  @Matches(/^[^\0]{1,100}$/u, {
    message: 'Длина фамилии не может превышать 100 символов',
  })
  lastName: string;

  @Transform(trimString)
  @Matches(/^[^\0]{1,255}$/u, {
    message: 'Адрес электронной почты должен содержать не более 255 символов.',
  })
  @IsEmail({}, { message: 'Некорректный адрес электронной почты.' })
  email: string;

  @Transform(trimString)
  @Matches(/^\+[1-9][0-9]{1,14}$/, {
    message: 'Неверынй формат номера телефона',
  })
  phone: string;

  @Matches(/^.{6,}$/su, {
    message: 'Длина пароля должна быть не меньше 6 символов',
  })
  password: string;

  @Optional()
  @IsIn([UserRole.CUSTOMER, UserRole.ORGANIZATION_OWNER], {
    message: 'Выберите тип аккаунта: клиент или организация.',
  })
  role?: UserRole.CUSTOMER | UserRole.ORGANIZATION_OWNER;
}
