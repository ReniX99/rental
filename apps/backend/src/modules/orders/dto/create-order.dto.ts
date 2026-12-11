import { Transform, Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsISO8601,
  IsObject,
  IsOptional,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { trimString } from '../../../shared/validation/trim-string';
import { DATE_PATTERN } from '../../../shared/validation/date-pattern';

class CreateOrderItemDto {
  @IsUUID('4')
  productId: string;

  @IsInt()
  @Min(1)
  @Max(Number.MAX_SAFE_INTEGER)
  quantity: number;
}

export class CreateOrderDto {
  @Matches(DATE_PATTERN)
  @IsISO8601({ strict: true })
  startAt: string;

  @Matches(DATE_PATTERN)
  @IsISO8601({ strict: true })
  endAt: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  @IsOptional()
  @Transform(trimString)
  @Matches(/^[^\0]*$/u)
  comment?: string | null;
}
