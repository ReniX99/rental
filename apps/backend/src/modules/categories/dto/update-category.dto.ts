import { Transform } from 'class-transformer';
import { IsOptional, Matches } from 'class-validator';
import { trimString } from '../../../shared/validation/trim-string';

export class UpdateCategoryDto {
  @Transform(trimString)
  @IsOptional()
  @Matches(/^[^\0]{1,100}$/u, {
    message: 'Название категории должно содержать от 1 до 100 символов.',
  })
  name?: string;

  @Transform(trimString)
  @IsOptional()
  @Matches(/^[^\0]*$/u, { message: 'Некорректное описание категории.' })
  description?: string | null;
}
