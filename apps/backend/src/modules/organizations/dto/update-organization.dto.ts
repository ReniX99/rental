import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, Matches, ValidateIf } from 'class-validator';
import { trimString } from '../../../shared/validation/trim-string';

export class UpdateOrganizationDto {
  @Transform(trimString)
  @ValidateIf((_, value: unknown) => value !== undefined)
  @Matches(/^[^\0]{1,255}$/u, {
    message: 'Длина названия организации не может превышать 255 символов.',
  })
  name?: string;

  @Transform(trimString)
  @IsOptional()
  @Matches(/^[^\0]*$/u, {
    message: 'Некорректное описание организации.',
  })
  description?: string | null;

  @Transform(trimString)
  @ValidateIf((_, value: unknown) => value !== undefined)
  @Matches(/^[^\0]{1,500}$/u, {
    message: 'Длина адреса организации не может превышать 500 символов.',
  })
  address?: string;

  @Transform(trimString)
  @ValidateIf((_, value: unknown) => value !== undefined)
  @Matches(/^\+[1-9][0-9]{1,14}$/, {
    message: 'Неверный формат номера телефона.',
  })
  phone?: string;

  @Transform(trimString)
  @ValidateIf((_, value: unknown) => value !== undefined)
  @Matches(/^[^\0]{1,255}$/u, {
    message: 'Длина адреса электронной почты не может превышать 255 символов.',
  })
  @IsEmail({}, { message: 'Некорректный адрес электронной почты.' })
  email?: string;
}
