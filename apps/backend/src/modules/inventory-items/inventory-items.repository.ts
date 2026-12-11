import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  InventoryItem,
  type InventoryStatus,
} from './entities/inventory-item.entity';

type InventorySerialNumberUpdate = Pick<InventoryItem, 'id'> & {
  serialNumber: string;
};

@Injectable()
export class InventoryItemsRepository {
  constructor(
    @InjectRepository(InventoryItem)
    private readonly inventoryItems: Repository<InventoryItem>,
  ) {}

  updateStatus(
    organizationId: string,
    id: string,
    status: InventoryStatus,
  ): Promise<boolean> {
    return this.inventoryItems.manager.transaction(async (manager) => {
      const inventory = manager.getRepository(InventoryItem);
      const item = await inventory
        .createQueryBuilder('item')
        .select('item.id', 'id')
        .innerJoin('item.product', 'product')
        .where('item.id = :id', { id })
        .andWhere('product.organizationId = :organizationId', {
          organizationId,
        })
        .setLock('pessimistic_write', undefined, ['product'])
        .getRawOne<{ id: string }>();

      if (!item) return false;

      const result = await inventory.update({ id: item.id }, { status });
      return result.affected === 1;
    });
  }

  updateSerialNumbers(
    organizationId: string,
    updates: InventorySerialNumberUpdate[],
  ): Promise<boolean> {
    const ids = updates.map(({ id }) => id);
    const serialNumbers = updates.map(({ serialNumber }) => serialNumber);

    return this.inventoryItems.manager.transaction(async (manager) => {
      const items = await manager
        .getRepository(InventoryItem)
        .createQueryBuilder('item')
        .select('item.id', 'id')
        .innerJoin('item.product', 'product')
        .where('item.id = ANY(:ids)', { ids })
        .andWhere('product.organizationId = :organizationId', {
          organizationId,
        })
        .orderBy('item.id', 'ASC')
        .setLock('pessimistic_write', undefined, ['item'])
        .getRawMany<{ id: string }>();

      if (items.length !== ids.length) return false;

      await manager.query(
        `UPDATE inventory_items AS item
         SET serial_number = changes.serial_number
         FROM unnest($1::uuid[], $2::varchar[]) AS changes(id, serial_number)
         WHERE item.id = changes.id`,
        [ids, serialNumbers],
      );

      return true;
    });
  }
}
