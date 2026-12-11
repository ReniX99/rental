import { IsEnum, IsISO8601, IsOptional, Matches } from 'class-validator';
import { DATE_PATTERN } from '../../../shared/validation/date-pattern';
import { OrderStatus } from '../entities/order.entity';

export class ListOrdersQueryDto {
  @IsOptional()
  @Matches(DATE_PATTERN)
  @IsISO8601({ strict: true })
  startAt?: string;

  @IsOptional()
  @Matches(DATE_PATTERN)
  @IsISO8601({ strict: true })
  endAt?: string;

  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;
}
