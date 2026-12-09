import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrganizationsService } from '../organizations/organizations.service';
import type { UpdateInventorySerialNumberDto } from './dto/update-inventory-serial-number.dto';
import { InventoryItemsRepository } from './inventory-items.repository';

@Injectable()
export class InventoryItemsService {
  constructor(
    private readonly inventoryItems: InventoryItemsRepository,
    private readonly organizations: OrganizationsService,
  ) {}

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
