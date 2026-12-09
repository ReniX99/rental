import type { InventoryItemResponseDto } from '../../inventory-items/dto/inventory-item-response.dto';
import type { ProductResponseDto } from './product-response.dto';

export interface ProductDetailsResponseDto extends ProductResponseDto {
  inventoryItems: InventoryItemResponseDto[];
}
