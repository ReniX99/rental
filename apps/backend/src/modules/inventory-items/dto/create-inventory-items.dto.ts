import { Transform } from 'class-transformer';
import { IsInt, Matches, Max, Min } from 'class-validator';
import { trimString } from '../../../shared/validation/trim-string';

const MAX_QUANTITY = 1000;
const QUANTITY_MESSAGE = `Укажите целое количество от 1 до ${MAX_QUANTITY}.`;

export class CreateInventoryItemsDto {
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
