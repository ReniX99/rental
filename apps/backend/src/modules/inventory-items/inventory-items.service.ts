import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrganizationsService } from '../organizations/organizations.service';
import type { CreateInventoryItemsDto } from './dto/create-inventory-items.dto';
import type { InventoryItemResponseDto } from './dto/inventory-item-response.dto';
import type { InventoryItemStatusResponseDto } from './dto/inventory-item-status-response.dto';
import type { UpdateInventorySerialNumberDto } from './dto/update-inventory-serial-number.dto';
import type { InventoryStatus } from './entities/inventory-item.entity';
import { InventoryItemsRepository } from './inventory-items.repository';

@Injectable()
export class InventoryItemsService {
  constructor(
    private readonly inventoryItems: InventoryItemsRepository,
    private readonly organizations: OrganizationsService,
  ) {}

  async create(
    ownerId: string,
    productId: string,
    { inventoryNumberPrefix, quantity }: CreateInventoryItemsDto,
  ): Promise<InventoryItemResponseDto[]> {
    const organizationId = await this.organizations.getIdForOwner(ownerId);
    const items = await this.inventoryItems.create(
      organizationId,
      productId,
      inventoryNumberPrefix,
      quantity,
    );
    if (!items) throw new NotFoundException('Товар не найден.');

    return items.map(
      ({ id, inventoryNumber, serialNumber, status, createdAt }) => ({
        id,
        inventoryNumber,
        serialNumber,
        status,
        createdAt,
      }),
    );
  }

  async updateStatus(
    ownerId: string,
    id: string,
    status: InventoryStatus,
  ): Promise<InventoryItemStatusResponseDto> {
    const organizationId = await this.organizations.getIdForOwner(ownerId);
    if (!(await this.inventoryItems.updateStatus(organizationId, id, status))) {
      throw new NotFoundException('Единица товара не найдена.');
    }

    return { id, status };
  }

  async updateSerialNumbers(
    ownerId: string,
    updates: UpdateInventorySerialNumberDto[],
  ): Promise<void> {
    if (updates.length === 0) {
      throw new BadRequestException('Укажите хотя бы одну единицу товара.');
    }

    const ids = new Set(updates.map(({ id }) => id.toLowerCase()));
    if (ids.size !== updates.length) {
      throw new BadRequestException('Единицы товаров не должны повторяться.');
    }

    const organizationId = await this.organizations.getIdForOwner(ownerId);
    await this.inventoryItems.updateSerialNumbers(organizationId, updates);
  }
}
