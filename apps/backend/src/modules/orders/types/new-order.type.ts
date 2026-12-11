import type { OrderItem } from '../entities/order-item.entity';
import type { Order } from '../entities/order.entity';

export interface NewOrder extends Pick<
  Order,
  'customerId' | 'startAt' | 'endAt' | 'comment'
> {
  quantities: ReadonlyMap<string, number>;
}

export interface CreatedOrder {
  order: Order;
  items: (Pick<OrderItem, 'id' | 'inventoryItemId' | 'price'> & {
    productId: string;
  })[];
}
