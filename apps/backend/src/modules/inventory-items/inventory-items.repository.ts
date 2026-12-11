import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';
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

  create(
    organizationId: string,
    productId: string,
    inventoryNumberPrefix: string,
    quantity: number,
  ): Promise<InventoryItem[] | null> {
    return this.inventoryItems.manager.transaction(
      'READ COMMITTED',
      async (manager) => {
        const product = await manager.findOne(Product, {
          select: { id: true },
          where: { id: productId, organizationId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!product) return null;

        const inventory = manager.getRepository(InventoryItem);
        const prefix = `${inventoryNumberPrefix}-`;
        const existing = await inventory
          .createQueryBuilder('item')
          .select('item.inventoryNumber', 'inventoryNumber')
          .where('item.productId = :productId', { productId })
          .andWhere('starts_with(item.inventoryNumber, :prefix)', { prefix })
          .getRawMany<{ inventoryNumber: string }>();

        let lastNumber = 0n;
        for (const { inventoryNumber } of existing) {
          const suffix = inventoryNumber.slice(prefix.length);
          if (/^\d+$/u.test(suffix)) {
            const number = BigInt(suffix);
            if (number > lastNumber) lastNumber = number;
          }
        }

        if (
          Array.from(`${prefix}${lastNumber + BigInt(quantity)}`).length > 100
        ) {
          throw new ConflictException(
            'Инвентарный номер превышает 100 символов. Укажите более короткий префикс.',
          );
        }

        const items = Array.from({ length: quantity }, (_, index) =>
          inventory.create({
            productId,
            inventoryNumber: `${prefix}${lastNumber + BigInt(index + 1)}`,
            serialNumber: null,
          }),
        );
        return inventory.save(items);
      },
    );
  }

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
