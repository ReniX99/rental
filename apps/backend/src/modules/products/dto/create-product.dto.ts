import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, Matches, Max, Min } from 'class-validator';
import { trimString } from '../../../shared/validation/trim-string';

const MAX_QUANTITY = 1000;
const QUANTITY_MESSAGE = `Укажите целое количество от 1 до ${MAX_QUANTITY}.`;

export class CreateProductDto {
  @IsUUID('4', { message: 'Категория товара не найдена.' })
  categoryId: string;

  @Transform(trimString)
  @Matches(/^[^\0]{1,255}$/u, {
    message: 'Длина названия товара не должна превышать 255 символов.',
  })
  name: string;

  @Transform(trimString)
  @IsOptional()
  @Matches(/^[^\0]*$/u, { message: 'Некорректное описание товара.' })
  description?: string | null;

  @Transform(trimString)
  @Matches(/^\d{1,10}(?:\.\d{1,2})?$/u, {
    message: 'Цена аренды не должна превышать 10 млн',
  })
  price: string;

  @Transform(trimString)
  @Matches(/^[^\p{Cc}]{1,95}$/u, {
    message:
      'Длина префикса инвентарного номера не должен превышать 95 символов.',
  })
  inventoryNumberPrefix: string;

  @Transform(({ value }: { value: unknown }) => {
    if (typeof value === 'string' && /^\d+$/u.test(value.trim())) {
      return Number(value);
    }
    return value;
  })
  @IsInt({ message: QUANTITY_MESSAGE })
  @Min(1, { message: QUANTITY_MESSAGE })
  @Max(MAX_QUANTITY, { message: QUANTITY_MESSAGE })
  quantity: number;
}
