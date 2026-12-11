import { BadRequestException, Injectable } from '@nestjs/common';
import { startOfTomorrowUtc } from '../../shared/utils/start-of-tomorrow-utc';
import { OrganizationsService } from '../organizations/organizations.service';
import type { CreateOrderDto } from './dto/create-order.dto';
import type { ListOrderResponseDto } from './dto/list-order-response.dto';
import type {
  ListOrganizationOrderResponseDto,
  OrganizationOrderedProductResponseDto,
} from './dto/list-organization-order-response.dto';
import type { ListOrganizationOrdersQueryDto } from './dto/list-organization-orders-query.dto';
import type { ListOrdersQueryDto } from './dto/list-orders-query.dto';
import type { OrderResponseDto } from './dto/order-response.dto';
import type { OrderStatusResponseDto } from './dto/order-status-response.dto';
import type { Order, OrderStatus } from './entities/order.entity';
import { OrdersRepository } from './orders.repository';
import type { OrderListFilter } from './types/order-list-filter.type';

@Injectable()
export class OrdersService {
  constructor(
    private readonly orders: OrdersRepository,
    private readonly organizations: OrganizationsService,
  ) {}

  async findAllForCustomer(
    customerId: string,
    query: ListOrdersQueryDto,
  ): Promise<ListOrderResponseDto[]> {
    const orders = await this.orders.findAllForCustomer(
      customerId,
      this.toListFilter(query),
    );

    return orders.map((order) => {
      const {
        customerId: _customerId,
        products,
        ...summary
      } = this.toListResponse(order);
      return {
        ...summary,
        organizationId: order.organizationId,
        products: products.map(
          ({ inventoryNumbers: _inventoryNumbers, ...product }) => product,
        ),
      };
    });
  }

  async findAllForOrganization(
    ownerId: string,
    { customerId, ...query }: ListOrganizationOrdersQueryDto,
  ): Promise<ListOrganizationOrderResponseDto[]> {
    const filter = this.toListFilter(query);
    const organizationId = await this.organizations.getIdForOwner(ownerId);
    const orders = await this.orders.findAllForOrganization(organizationId, {
      ...filter,
      customerId,
    });
    return orders.map((order) => this.toListResponse(order));
  }

  async updateStatus(
    ownerId: string,
    id: string,
    status: OrderStatus,
  ): Promise<OrderStatusResponseDto> {
    const organizationId = await this.organizations.getIdForOwner(ownerId);
    const order = await this.orders.updateStatus(organizationId, id, status);
    return {
      id: order.id,
      status: order.status,
      issuedAt: order.issuedAt,
      returnedAt: order.returnedAt,
      updatedAt: order.updatedAt,
    };
  }

  private toListFilter(query: ListOrdersQueryDto): OrderListFilter {
    if (query.startAt && query.endAt && query.startAt > query.endAt) {
      throw new BadRequestException(
        'Дата начала должна быть не позже даты окончания.',
      );
    }

    const startAt = query.startAt
      ? new Date(`${query.startAt}T00:00:00Z`)
      : undefined;
    const endAt = query.endAt
      ? new Date(`${query.endAt}T00:00:00Z`)
      : undefined;
    if (endAt) endAt.setUTCDate(endAt.getUTCDate() + 1);

    return { startAt, endAt, status: query.status };
  }

  private toListResponse(order: Order): ListOrganizationOrderResponseDto {
    const products = new Map<string, OrganizationOrderedProductResponseDto>();
    for (const { inventoryItem, price } of order.items) {
      const { id: productId, name } = inventoryItem.product;
      const key = `${productId}:${price}`;
      const product = products.get(key);
      if (product) {
        product.quantity += 1;
        product.inventoryNumbers.push(inventoryItem.inventoryNumber);
      } else {
        products.set(key, {
          productId,
          name,
          price,
          quantity: 1,
          inventoryNumbers: [inventoryItem.inventoryNumber],
        });
      }
    }

    // The stored end is exclusive. Use the last included day for the API.
    const lastDay = new Date(order.endAt.getTime() - 1);
    return {
      id: order.id,
      customerId: order.customerId,
      organizationName: order.organization.name,
      status: order.status,
      startAt: order.startAt.toISOString().slice(0, 10),
      endAt: lastDay.toISOString().slice(0, 10),
      comment: order.comment,
      createdAt: order.createdAt,
      products: [...products.values()],
    };
  }

  async create(
    customerId: string,
    body: CreateOrderDto,
  ): Promise<OrderResponseDto> {
    if (body.startAt > body.endAt) {
      throw new BadRequestException(
        'Дата начала должна быть не позже даты окончания.',
      );
    }

    const startAt = new Date(`${body.startAt}T00:00:00Z`);
    if (startAt < startOfTomorrowUtc()) {
      throw new BadRequestException(
        'Дата начала аренды должна быть не раньше завтрашнего дня.',
      );
    }

    const endAt = new Date(`${body.endAt}T00:00:00Z`);
    endAt.setUTCDate(endAt.getUTCDate() + 1);

    const quantities = new Map(
      body.items.map(({ productId, quantity }) => [
        productId.toLowerCase(),
        quantity,
      ]),
    );
    if (quantities.size !== body.items.length) {
      throw new BadRequestException(
        'Укажите каждый товар в бронировании один раз.',
      );
    }

    const { order, items } = await this.orders.create({
      customerId,
      startAt,
      endAt,
      comment: body.comment || null,
      quantities,
    });

    return {
      id: order.id,
      customerId: order.customerId,
      organizationId: order.organizationId,
      status: order.status,
      startAt: body.startAt,
      endAt: body.endAt,
      comment: order.comment,
      createdAt: order.createdAt,
      items,
    };
  }
}
