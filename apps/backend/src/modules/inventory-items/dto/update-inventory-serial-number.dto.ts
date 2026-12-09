import { Transform } from 'class-transformer';
import { IsUUID, Matches } from 'class-validator';
import { trimString } from '../../../shared/validation/trim-string';

export class UpdateInventorySerialNumberDto {
  @IsUUID(undefined, { message: 'Укажите корректный ID единицы товара.' })
  id: string;

  @Transform(trimString)
  @Matches(/^[^\p{Cc}]{1,100}$/u, {
    message: 'Серийный номер не должен превышать 100 символов.',
  })
  serialNumber: string;
}
