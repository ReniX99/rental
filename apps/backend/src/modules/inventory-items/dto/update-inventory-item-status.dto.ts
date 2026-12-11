import { IsEnum } from 'class-validator';
import { InventoryStatus } from '../entities/inventory-item.entity';

export class UpdateInventoryItemStatusDto {
  @IsEnum(InventoryStatus)
  status: InventoryStatus;
}
