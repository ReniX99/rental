import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { startOfTomorrowUtc } from '../../shared/utils/start-of-tomorrow-utc';
import { CategoriesService } from '../categories/categories.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { S3StorageService } from '../s3-storage/s3-storage.service';
import type { AvailableProductsQueryDto } from './dto/available-products-query.dto';
import type { AvailableProductsResponseDto } from './dto/available-products-response.dto';
import type { CreateProductDto } from './dto/create-product.dto';
import type { ProductDetailsResponseDto } from './dto/product-details-response.dto';
import type { ProductResponseDto } from './dto/product-response.dto';
import type { ProductStatusResponseDto } from './dto/product-status-response.dto';
import type { Product } from './entities/product.entity';
import { ProductsRepository } from './products.repository';

export interface ProductPhoto {
  buffer: Buffer;
  mimetype: string;
}

@Injectable()
export class ProductsService {
  constructor(
    private readonly products: ProductsRepository,
    private readonly organizations: OrganizationsService,
    private readonly categories: CategoriesService,
    private readonly storage: S3StorageService,
  ) {}

  async findAvailable({
    startDate,
    endDate,
    categoryId,
    name,
    page,
    limit,
  }: AvailableProductsQueryDto): Promise<AvailableProductsResponseDto> {
    if (startDate > endDate) {
      throw new BadRequestException(
        'Дата начала должна быть не позже даты окончания.',
      );
    }

    const startAt = new Date(`${startDate}T00:00:00Z`);
    if (startAt < startOfTomorrowUtc()) {
      throw new BadRequestException(
        'Дата начала аренды должна быть не раньше завтрашнего дня.',
      );
    }

    const endAt = new Date(`${endDate}T00:00:00Z`);
    endAt.setUTCDate(endAt.getUTCDate() + 1);

    const { products, total } = await this.products.findAvailable({
      startAt,
      endAt,
      categoryId,
      name,
      offset: (page - 1) * limit,
      limit,
    });

    const items = await Promise.all(
      products.map(async ({ product, quantity }) => ({
        ...(await this.toStoredProductResponse(product, quantity)),
        categoryName: product.category.name,
        organizationName: product.organization.name,
      })),
    );

    return { items, page, limit, total };
  }

  async findAllForOwner(ownerId: string): Promise<ProductResponseDto[]> {
    const organizationId = await this.organizations.getIdForOwner(ownerId);
    const products =
      await this.products.findAllByOrganizationId(organizationId);

    return Promise.all(
      products.map(({ product, quantity }) =>
        this.toStoredProductResponse(product, quantity),
      ),
    );
  }

  async findOneForOwner(
    ownerId: string,
    id: string,
  ): Promise<ProductDetailsResponseDto> {
    const organizationId = await this.organizations.getIdForOwner(ownerId);
    const product = await this.products.findByIdAndOrganizationId(
      id,
      organizationId,
    );

    if (!product) {
      throw new NotFoundException('Товар не найден.');
    }

    const inventoryItems = product.inventoryItems.map(
      ({ id, inventoryNumber, serialNumber, status, createdAt }) => ({
        id,
        inventoryNumber,
        serialNumber,
        status,
        createdAt,
      }),
    );

    return {
      ...(await this.toStoredProductResponse(product, inventoryItems.length)),
      inventoryItems,
    };
  }

  async updateStatus(
    ownerId: string,
    id: string,
    isActive: boolean,
  ): Promise<ProductStatusResponseDto> {
    const organizationId = await this.organizations.getIdForOwner(ownerId);
    if (!(await this.products.updateStatus(id, organizationId, isActive))) {
      throw new NotFoundException('Товар не найден.');
    }

    return { id, isActive };
  }

  async create(
    ownerId: string,
    {
      categoryId,
      name,
      description,
      price,
      inventoryNumberPrefix,
      quantity,
    }: CreateProductDto,
    photo?: ProductPhoto,
  ): Promise<ProductResponseDto> {
    const organizationId = await this.organizations.getIdForOwner(ownerId);
    await this.categories.findOne(categoryId);

    const imagePath = photo
      ? `products/${organizationId}/${randomUUID()}`
      : null;
    const imageUrl =
      photo && imagePath
        ? await this.storage.uploadImage(
            imagePath,
            photo.buffer,
            photo.mimetype,
          )
        : null;
    const [whole, cents = ''] = price.split('.');
    const normalizedPrice = `${whole.replace(/^0+(?=\d)/u, '')}.${cents.padEnd(2, '0')}`;

    const inventoryNumbers = Array.from(
      { length: quantity },
      (_, index) => `${inventoryNumberPrefix}-${index + 1}`,
    );
    const product = await this.products.create(
      {
        organizationId,
        categoryId,
        name,
        description: description || null,
        price: normalizedPrice,
        imagePath,
      },
      inventoryNumbers,
    );

    return this.toResponse(product, imageUrl, inventoryNumbers.length);
  }

  private async toStoredProductResponse(
    product: Product,
    quantity: number,
  ): Promise<ProductResponseDto> {
    const imageUrl = product.imagePath
      ? await this.storage.getImageUrl(product.imagePath)
      : null;

    return this.toResponse(product, imageUrl, quantity);
  }

  private toResponse(
    product: Product,
    imageUrl: string | null,
    quantity: number,
  ): ProductResponseDto {
    return {
      id: product.id,
      organizationId: product.organizationId,
      categoryId: product.categoryId,
      name: product.name,
      description: product.description,
      price: product.price,
      quantity,
      imageUrl,
      isActive: product.isActive,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }
}
