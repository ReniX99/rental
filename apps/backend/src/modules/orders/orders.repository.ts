import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
  type FindOptionsWhere,
} from 'typeorm';
import {
  InventoryItem,
  InventoryStatus,
} from '../inventory-items/entities/inventory-item.entity';
import { Product } from '../products/entities/product.entity';
import { OrderItem } from './entities/order-item.entity';
import { Order, OrderStatus } from './entities/order.entity';
import type { CreatedOrder, NewOrder } from './types/new-order.type';
import type { OrderListFilter } from './types/order-list-filter.type';

const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.ACTIVE, OrderStatus.CANCELLED],
  [OrderStatus.ACTIVE]: [OrderStatus.COMPLETED],
  [OrderStatus.COMPLETED]: [],
  [OrderStatus.CANCELLED]: [],
};

@Injectable()
export class OrdersRepository {
  constructor(
    @InjectRepository(Order)
    private readonly orders: Repository<Order>,
  ) {}

  updateStatus(
    organizationId: string,
    id: string,
    status: OrderStatus,
  ): Promise<Order> {
    return this.orders.manager.transaction(async (manager) => {
      const orders = manager.getRepository(Order);
      const order = await orders.findOne({
        where: { id, organizationId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) {
        throw new NotFoundException('Заказ не найден.');
      }

      if (order.status === status) return order;

      if (!ORDER_STATUS_TRANSITIONS[order.status].includes(status)) {
        throw new ConflictException(
          `Нельзя изменить статус заказа с ${order.status} на ${status}.`,
        );
      }

      order.status = status;
      if (status === OrderStatus.ACTIVE) order.issuedAt = new Date();
      if (status === OrderStatus.COMPLETED) order.returnedAt = new Date();

      return orders.save(order);
    });
  }

  findAllForCustomer(
    customerId: string,
    filter: OrderListFilter,
  ): Promise<Order[]> {
    return this.findAll({ customerId }, filter);
  }

  findAllForOrganization(
    organizationId: string,
    { customerId, ...filter }: OrderListFilter & { customerId?: string },
  ): Promise<Order[]> {
    const where: FindOptionsWhere<Order> = { organizationId };
    if (customerId) where.customerId = customerId;
    return this.findAll(where, filter);
  }

  private findAll(
    where: FindOptionsWhere<Order>,
    { startAt, endAt, status }: OrderListFilter,
  ): Promise<Order[]> {
    if (startAt) where.startAt = MoreThanOrEqual(startAt);
    if (endAt) where.endAt = LessThanOrEqual(endAt);
    if (status) where.status = status;

    return this.orders.find({
      where,
      relations: {
        organization: true,
        items: { inventoryItem: { product: true } },
      },
      select: {
        id: true,
        customerId: true,
        organizationId: true,
        organization: { id: true, name: true },
        status: true,
        startAt: true,
        endAt: true,
        comment: true,
        createdAt: true,
        items: {
          id: true,
          price: true,
          inventoryItem: {
            id: true,
            inventoryNumber: true,
            product: { id: true, name: true },
          },
        },
      },
      order: { endAt: 'DESC', createdAt: 'DESC', id: 'DESC' },
    });
  }

  create({ quantities, ...data }: NewOrder): Promise<CreatedOrder> {
    return this.orders.manager.transaction(
      'READ COMMITTED',
      async (manager) => {
        const products = await manager
          .getRepository(Product)
          .createQueryBuilder('product')
          .where('product.id = ANY(:ids)', { ids: [...quantities.keys()] })
          .orderBy('product.id', 'ASC')
          .setLock('pessimistic_write')
          .getMany();

        if (products.length !== quantities.size) {
          throw new NotFoundException('Один или несколько товаров не найдены.');
        }

        const organizationId = products[0].organizationId;
        if (
          products.some((product) => product.organizationId !== organizationId)
        ) {
          throw new BadRequestException(
            'Все товары в бронировании должны принадлежать одной организации.',
          );
        }

        const selectedItems: {
          productId: string;
          inventoryItemId: string;
          price: string;
        }[] = [];

        for (const product of products) {
          if (!product.isActive) {
            throw new ConflictException(
              `Товар "${product.name}" недоступен для аренды.`,
            );
          }

          const quantity = quantities.get(product.id)!;
          const query = manager
            .getRepository(InventoryItem)
            .createQueryBuilder('item')
            .select('item.id', 'id')
            .where('item.productId = :productId', { productId: product.id })
            .andWhere('item.status = :status', {
              status: InventoryStatus.ACTIVE,
            });

          const overlappingOrder = query
            .subQuery()
            .select('1')
            .from(OrderItem, 'orderItem')
            .innerJoin('orderItem.order', 'booking')
            .where('orderItem.inventoryItemId = item.id')
            .andWhere('booking.status IN (:...blockingStatuses)')
            .andWhere('booking.startAt < :endAt AND booking.endAt > :startAt');

          const items = await query
            .andWhere(`NOT EXISTS ${overlappingOrder.getQuery()}`, {
              blockingStatuses: [
                OrderStatus.PENDING,
                OrderStatus.CONFIRMED,
                OrderStatus.ACTIVE,
              ],
              startAt: data.startAt,
              endAt: data.endAt,
            })
            .orderBy('item.id', 'ASC')
            .limit(quantity)
            .getRawMany<{ id: string }>();

          if (items.length < quantity) {
            throw new ConflictException(
              `Недостаточно свободных экземпляров товара "${product.name}" на выбранный период.`,
            );
          }

          for (const item of items) {
            selectedItems.push({
              productId: product.id,
              inventoryItemId: item.id,
              price: product.price,
            });
          }
        }

        const order = await manager.save(Order, {
          ...data,
          organizationId,
          status: OrderStatus.PENDING,
        });
        const savedItems = await manager.save(
          OrderItem,
          selectedItems.map(({ inventoryItemId, price }) => ({
            orderId: order.id,
            inventoryItemId,
            price,
          })),
        );

        return {
          order,
          items: savedItems.map(({ id, inventoryItemId, price }, index) => ({
            id,
            inventoryItemId,
            price,
            productId: selectedItems[index].productId,
          })),
        };
      },
    );
  }
}
