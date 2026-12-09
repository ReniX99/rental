import type { InventoryStatus } from '../entities/inventory-item.entity';

export interface InventoryItemResponseDto {
  id: string;
  inventoryNumber: string;
  serialNumber: string | null;
  status: InventoryStatus;
  createdAt: Date;
}
