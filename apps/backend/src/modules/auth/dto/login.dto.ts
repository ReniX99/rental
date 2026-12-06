import { Transform } from 'class-transformer';
import { IsEmail, Matches } from 'class-validator';
import { trimString } from '../../../shared/validation/trim-string';

export class LoginDto {
  @Transform(trimString)
  @Matches(/^[^\0]{1,255}$/u, {
    message: 'Длина адреса электронной почты не может превышать 255 символов',
  })
  @IsEmail({}, { message: 'Некорректный адрес электронной почты.' })
  email: string;

  @Matches(/^.{6,}$/su, {
    message: 'Длина пароля должна быть не меньше 6 символов',
  })
  password: string;
}
