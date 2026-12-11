import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  InventoryItem,
  InventoryStatus,
} from '../inventory-items/entities/inventory-item.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { OrderStatus } from '../orders/entities/order.entity';
import { Product } from './entities/product.entity';
import type { AvailableProductsFilter } from './types/available-products-filter.type';
import type { ProductUpdate } from './types/product-update.type';
import type { ProductWithQuantity } from './types/product-with-quantity.type';

type NewProduct = Pick<
  Product,
  | 'organizationId'
  | 'categoryId'
  | 'name'
  | 'description'
  | 'price'
  | 'imagePath'
>;

@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
  ) {}

  async findAllByOrganizationId(
    organizationId: string,
  ): Promise<ProductWithQuantity[]> {
    const { entities, raw } = await this.products
      .createQueryBuilder('product')
      .innerJoin('product.category', 'category')
      .leftJoin('product.inventoryItems', 'item')
      .addSelect('COUNT(item.id)', 'quantity')
      .where('product.organizationId = :organizationId', { organizationId })
      .groupBy('product.id')
      .addGroupBy('category.name')
      .orderBy('product.isActive', 'DESC')
      .addOrderBy('category.name', 'ASC')
      .addOrderBy('product.name', 'ASC')
      .addOrderBy('product.id', 'ASC')
      .getRawAndEntities<{ product_id: string; quantity: string }>();

    return this.mapProductsWithQuantity(entities, raw);
  }

  async findAvailable({
    startAt,
    endAt,
    categoryId,
    name,
    offset,
    limit,
  }: AvailableProductsFilter): Promise<{
    products: ProductWithQuantity[];
    total: number;
  }> {
    const query = this.products
      .createQueryBuilder('product')
      .innerJoin('product.category', 'category')
      .innerJoin('product.organization', 'organization')
      .innerJoin(
        'product.inventoryItems',
        'item',
        'item.status = :itemStatus',
        {
          itemStatus: InventoryStatus.ACTIVE,
        },
      )
      .where('product.isActive = TRUE');

    const overlappingOrder = query
      .subQuery()
      .select('1')
      .from(OrderItem, 'orderItem')
      .innerJoin('orderItem.order', 'booking')
      .where('orderItem.inventoryItemId = item.id')
      .andWhere('booking.status IN (:...blockingStatuses)')
      .andWhere('booking.startAt < :endAt AND booking.endAt > :startAt');

    query.andWhere(`NOT EXISTS ${overlappingOrder.getQuery()}`, {
      blockingStatuses: [
        OrderStatus.PENDING,
        OrderStatus.CONFIRMED,
        OrderStatus.ACTIVE,
      ],
      startAt,
      endAt,
    });

    if (categoryId) {
      query.andWhere('product.categoryId = :categoryId', { categoryId });
    }

    if (name) {
      const escapedName = name.replace(/[!%_]/gu, '!$&');
      query.andWhere("product.name ILIKE :name ESCAPE '!'", {
        name: `%${escapedName}%`,
      });
    }

    const countQuery = query.clone();
    query
      .addSelect([
        'category.id',
        'category.name',
        'organization.id',
        'organization.name',
      ])
      .addSelect('COUNT(item.id)', 'quantity')
      .groupBy('product.id')
      .addGroupBy('category.id')
      .addGroupBy('organization.id')
      .orderBy('product.name', 'ASC')
      .addOrderBy('product.id', 'ASC')
      .offset(offset)
      .limit(limit);
    const [{ entities, raw }, total] = await Promise.all([
      query.getRawAndEntities<{ product_id: string; quantity: string }>(),
      countQuery.getCount(),
    ]);

    return { products: this.mapProductsWithQuantity(entities, raw), total };
  }

  findByIdAndOrganizationId(
    id: string,
    organizationId: string,
  ): Promise<Product | null> {
    return this.products.findOne({
      where: { id, organizationId },
      relations: { inventoryItems: true },
      order: { inventoryItems: { createdAt: 'ASC', id: 'ASC' } },
    });
  }

  async updateStatus(
    id: string,
    organizationId: string,
    isActive: boolean,
  ): Promise<boolean> {
    const result = await this.products.update(
      { id, organizationId },
      { isActive },
    );
    return result.affected === 1;
  }

  existsForOrganization(id: string, organizationId: string): Promise<boolean> {
    return this.products.existsBy({ id, organizationId });
  }

  existsByImagePath(imagePath: string): Promise<boolean> {
    return this.products.existsBy({ imagePath });
  }

  update(
    id: string,
    organizationId: string,
    changes: ProductUpdate,
  ): Promise<
    (ProductWithQuantity & { previousImagePath: string | null }) | null
  > {
    return this.products.manager.transaction(async (manager) => {
      const products = manager.getRepository(Product);
      const where = { id, organizationId };
      const current = await products.findOne({
        select: { id: true, imagePath: true },
        where,
        lock: { mode: 'pessimistic_write' },
      });
      if (!current) return null;

      await products.update(where, changes);
      const product = await products.findOneByOrFail(where);
      const quantity = await manager.countBy(InventoryItem, { productId: id });
      return { product, quantity, previousImagePath: current.imagePath };
    });
  }

  create(data: NewProduct, inventoryNumbers: string[]): Promise<Product> {
    return this.products.manager.transaction(async (manager) => {
      const products = manager.getRepository(Product);
      const product = await products.save(products.create(data));
      await manager.insert(
        InventoryItem,
        inventoryNumbers.map((inventoryNumber) => ({
          productId: product.id,
          inventoryNumber,
        })),
      );

      return product;
    });
  }

  private mapProductsWithQuantity(
    products: Product[],
    rows: { product_id: string; quantity: string }[],
  ): ProductWithQuantity[] {
    const quantities = new Map(
      rows.map(({ product_id, quantity }) => [product_id, Number(quantity)]),
    );

    return products.map((product) => ({
      product,
      quantity: quantities.get(product.id) ?? 0,
    }));
  }
}
