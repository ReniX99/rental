import { Transform } from 'class-transformer';
import { IsOptional, IsUUID, Matches, ValidateIf } from 'class-validator';
import { trimString } from '../../../shared/validation/trim-string';

export class UpdateProductDto {
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsUUID('4', { message: 'Неверный формат категории' })
  categoryId?: string;

  @Transform(trimString)
  @ValidateIf((_, value: unknown) => value !== undefined)
  @Matches(/^[^\0]{1,255}$/u, {
    message: 'Длина названия товара не должна превышать 255 символов.',
  })
  name?: string;

  @Transform(trimString)
  @IsOptional()
  @Matches(/^[^\0]*$/u, { message: 'Некорректное описание товара.' })
  description?: string | null;

  @Transform(trimString)
  @ValidateIf((_, value: unknown) => value !== undefined)
  @Matches(/^\d{1,10}(?:\.\d{1,2})?$/u, {
    message: 'Цена не должна превышать 99999999.99',
  })
  price?: string;
}
