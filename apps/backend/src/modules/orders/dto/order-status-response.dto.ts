import type { OrderStatus } from '../entities/order.entity';

export interface OrderStatusResponseDto {
  id: string;
  status: OrderStatus;
  issuedAt: Date | null;
  returnedAt: Date | null;
  updatedAt: Date;
}
