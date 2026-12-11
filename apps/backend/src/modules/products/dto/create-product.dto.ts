import { Transform } from 'class-transformer';
import { IsOptional, IsUUID, Matches } from 'class-validator';
import { trimString } from '../../../shared/validation/trim-string';
import { CreateInventoryItemsDto } from '../../inventory-items/dto/create-inventory-items.dto';

export class CreateProductDto extends CreateInventoryItemsDto {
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
}
