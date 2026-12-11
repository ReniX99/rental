import type { InventoryItemResponseDto } from './inventory-item-response.dto';

export type InventoryItemStatusResponseDto = Pick<
  InventoryItemResponseDto,
  'id' | 'status'
>;
