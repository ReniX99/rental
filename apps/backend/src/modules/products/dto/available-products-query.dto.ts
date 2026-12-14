import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsISO8601,
  IsOptional,
  IsUUID,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { DATE_PATTERN } from '../../../shared/validation/date-pattern';
import { parseInteger } from '../../../shared/validation/parse-integer';
import { trimString } from '../../../shared/validation/trim-string';

const MAX_LIMIT = 100;

export class AvailableProductsQueryDto {
  @Matches(DATE_PATTERN)
  @IsISO8601({ strict: true })
  startDate: string;

  @Matches(DATE_PATTERN)
  @IsISO8601({ strict: true })
  endDate: string;

  @ApiPropertyOptional({ type: 'integer' })
  @Transform(parseInteger)
  @IsInt()
  @Min(1)
  @Max(Math.floor(Number.MAX_SAFE_INTEGER / MAX_LIMIT))
  page = 1;

  @ApiPropertyOptional({ type: 'integer' })
  @Transform(parseInteger)
  @IsInt()
  @Min(1)
  @Max(MAX_LIMIT)
  limit = 20;

  @IsOptional()
  @IsUUID('4')
  categoryId?: string;

  @IsOptional()
  @Transform(trimString)
  @Matches(/^[^\0]{1,255}$/u)
  name?: string;
}
