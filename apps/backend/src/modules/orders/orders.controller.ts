import { CurrentUser } from '@nestjs/authentication';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import {
  IsCustomer,
  IsOrganizationOwner,
} from '../../common/decorators/roles.decorator';
import { CreateOrderDto } from './dto/create-order.dto';
import type { ListOrderResponseDto } from './dto/list-order-response.dto';
import { ListOrdersQueryDto } from './dto/list-orders-query.dto';
import type { ListOrganizationOrderResponseDto } from './dto/list-organization-order-response.dto';
import { ListOrganizationOrdersQueryDto } from './dto/list-organization-orders-query.dto';
import type { OrderResponseDto } from './dto/order-response.dto';
import type { OrderStatusResponseDto } from './dto/order-status-response.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
@IsCustomer()
@ApiBearerAuth()
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  findAll(
    @CurrentUser('id') customerId: string,
    @Query() query: ListOrdersQueryDto,
  ): Promise<ListOrderResponseDto[]> {
    return this.orders.findAllForCustomer(customerId, query);
  }

  @Get('organization')
  @IsOrganizationOwner()
  findAllForOrganization(
    @CurrentUser('id') ownerId: string,
    @Query() query: ListOrganizationOrdersQueryDto,
  ): Promise<ListOrganizationOrderResponseDto[]> {
    return this.orders.findAllForOrganization(ownerId, query);
  }

  @Patch(':id/status')
  @IsOrganizationOwner()
  updateStatus(
    @CurrentUser('id') ownerId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { status }: UpdateOrderStatusDto,
  ): Promise<OrderStatusResponseDto> {
    return this.orders.updateStatus(ownerId, id, status);
  }

  @Post()
  create(
    @CurrentUser('id') customerId: string,
    @Body() body: CreateOrderDto,
  ): Promise<OrderResponseDto> {
    return this.orders.create(customerId, body);
  }
}
