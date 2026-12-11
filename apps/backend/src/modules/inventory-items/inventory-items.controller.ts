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
} from '@nestjs/common';
import { IsOrganizationOwner } from '../../common/decorators/roles.decorator';
import type { InventoryItemStatusResponseDto } from './dto/inventory-item-status-response.dto';
import { UpdateInventoryItemStatusDto } from './dto/update-inventory-item-status.dto';
import { UpdateInventorySerialNumberDto } from './dto/update-inventory-serial-number.dto';
import { InventoryItemsService } from './inventory-items.service';

@Controller('products/inventory-items')
@IsOrganizationOwner()
export class InventoryItemsController {
  constructor(private readonly inventoryItems: InventoryItemsService) {}

  @Patch(':id/status')
  updateStatus(
    @CurrentUser('id') ownerId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { status }: UpdateInventoryItemStatusDto,
  ): Promise<InventoryItemStatusResponseDto> {
    return this.inventoryItems.updateStatus(ownerId, id, status);
  }

  @Patch('serial-numbers')
  @HttpCode(HttpStatus.NO_CONTENT)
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
