import type { OrderStatus } from '../entities/order.entity';

interface OrderItemResponseDto {
  id: string;
  productId: string;
  inventoryItemId: string;
  price: string;
}

export interface OrderResponseDto {
  id: string;
  customerId: string;
  organizationId: string;
  status: OrderStatus;
  startAt: string;
  endAt: string;
  comment: string | null;
  createdAt: Date;
  items: OrderItemResponseDto[];
}
