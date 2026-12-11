import { BadRequestException, Injectable } from '@nestjs/common';
import { startOfTomorrowUtc } from '../../shared/utils/start-of-tomorrow-utc';
import type { CreateOrderDto } from './dto/create-order.dto';
import type { OrderResponseDto } from './dto/order-response.dto';
import { OrdersRepository } from './orders.repository';

@Injectable()
export class OrdersService {
  constructor(private readonly orders: OrdersRepository) {}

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
