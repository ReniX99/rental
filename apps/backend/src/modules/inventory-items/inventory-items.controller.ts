import { CurrentUser } from '@nestjs/authentication';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseArrayPipe,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { IsOrganizationOwner } from '../../common/decorators/roles.decorator';
import { CreateInventoryItemsDto } from './dto/create-inventory-items.dto';
import type { InventoryItemResponseDto } from './dto/inventory-item-response.dto';
import type { InventoryItemStatusResponseDto } from './dto/inventory-item-status-response.dto';
import { UpdateInventoryItemStatusDto } from './dto/update-inventory-item-status.dto';
import { UpdateInventorySerialNumberDto } from './dto/update-inventory-serial-number.dto';
import { InventoryItemsService } from './inventory-items.service';

@Controller('products')
@IsOrganizationOwner()
@ApiBearerAuth()
export class InventoryItemsController {
  constructor(private readonly inventoryItems: InventoryItemsService) {}

  @Post(':productId/inventory-items')
  create(
    @CurrentUser('id') ownerId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() body: CreateInventoryItemsDto,
  ): Promise<InventoryItemResponseDto[]> {
    return this.inventoryItems.create(ownerId, productId, body);
  }

  @Patch('inventory-items/:id/status')
  updateStatus(
    @CurrentUser('id') ownerId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { status }: UpdateInventoryItemStatusDto,
  ): Promise<InventoryItemStatusResponseDto> {
    return this.inventoryItems.updateStatus(ownerId, id, status);
  }

  @Patch('inventory-items/serial-numbers')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBody({ type: [UpdateInventorySerialNumberDto] })
  updateInventorySerialNumbers(
    @CurrentUser('id') ownerId: string,
    @Body(
      new ParseArrayPipe({
        items: UpdateInventorySerialNumberDto,
        whitelist: true,
        forbidNonWhitelisted: true,
        forbidUnknownValues: true,
      }),
    )
    updates: UpdateInventorySerialNumberDto[],
  ): Promise<void> {
    return this.inventoryItems.updateSerialNumbers(ownerId, updates);
  }
}
