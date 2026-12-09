import type { InventoryStatus } from '../entities/inventory-item.entity';
import type { ProductResponseDto } from './product-response.dto';

export interface InventoryItemResponseDto {
  id: string;
  inventoryNumber: string;
  serialNumber: string | null;
  status: InventoryStatus;
  createdAt: Date;
}

export interface ProductDetailsResponseDto extends ProductResponseDto {
  inventoryItems: InventoryItemResponseDto[];
}
