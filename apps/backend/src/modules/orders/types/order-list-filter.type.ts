import type { OrderStatus } from '../entities/order.entity';

export interface OrderListFilter {
  startAt?: Date;
  endAt?: Date;
  status?: OrderStatus;
}
