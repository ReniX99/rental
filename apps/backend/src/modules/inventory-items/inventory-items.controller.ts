import { CurrentUser } from '@nestjs/authentication';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  ParseArrayPipe,
  Patch,
} from '@nestjs/common';
import { IsOrganizationOwner } from '../../common/decorators/roles.decorator';
import { UpdateInventorySerialNumberDto } from './dto/update-inventory-serial-number.dto';
import { InventoryItemsService } from './inventory-items.service';

@Controller('products/inventory-items')
@IsOrganizationOwner()
export class InventoryItemsController {
  constructor(private readonly inventoryItems: InventoryItemsService) {}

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
