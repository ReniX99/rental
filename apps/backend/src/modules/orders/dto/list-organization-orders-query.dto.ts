import { IsOptional, IsUUID } from 'class-validator';
import { ListOrdersQueryDto } from './list-orders-query.dto';

export class ListOrganizationOrdersQueryDto extends ListOrdersQueryDto {
  @IsOptional()
  @IsUUID('4')
  customerId?: string;
}
