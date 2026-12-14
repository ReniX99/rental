import { CurrentUser } from '@nestjs/authentication';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseFilePipeBuilder,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiExtraModels,
  getSchemaPath,
} from '@nestjs/swagger';
import {
  IsAuthenticated,
  IsOrganizationOwner,
} from '../../common/decorators/roles.decorator';
import { AvailableProductsQueryDto } from './dto/available-products-query.dto';
import type { AvailableProductsResponseDto } from './dto/available-products-response.dto';
import { CreateProductDto } from './dto/create-product.dto';
import type { ProductDetailsResponseDto } from './dto/product-details-response.dto';
import type { ProductResponseDto } from './dto/product-response.dto';
import type { ProductStatusResponseDto } from './dto/product-status-response.dto';
import { UpdateProductStatusDto } from './dto/update-product-status.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService, type ProductPhoto } from './products.service';

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
const productPhotoSchema = {
  type: 'object',
  properties: { photo: { type: 'string', format: 'binary' } },
};
const ProductPhotoInterceptor = FileInterceptor('photo', {
  limits: { fileSize: MAX_PHOTO_SIZE + 1, files: 1, fields: 6 },
});
const productPhotoPipe = new ParseFilePipeBuilder()
  .addMaxSizeValidator({ maxSize: MAX_PHOTO_SIZE + 1 })
  .addFileTypeValidator({
    fileType: /^image\/(?:jpeg|png|webp)$/u,
    overrideMimeType: true,
    errorMessage: 'Загрузите фотографию в формате JPEG, PNG или WebP.',
  })
  .build({ fileIsRequired: false });

@Controller('products')
@ApiBearerAuth()
@ApiExtraModels(CreateProductDto, UpdateProductDto)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  @IsOrganizationOwner()
  findAll(@CurrentUser('id') ownerId: string): Promise<ProductResponseDto[]> {
    return this.products.findAllForOwner(ownerId);
  }

  @Get('available')
  @IsAuthenticated()
  findAvailable(
    @Query() query: AvailableProductsQueryDto,
  ): Promise<AvailableProductsResponseDto> {
    return this.products.findAvailable(query);
  }

  @Get(':id')
  @IsOrganizationOwner()
  findOne(
    @CurrentUser('id') ownerId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ProductDetailsResponseDto> {
    return this.products.findOneForOwner(ownerId, id);
  }

  @Patch(':id/status')
  @IsOrganizationOwner()
  updateStatus(
    @CurrentUser('id') ownerId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { isActive }: UpdateProductStatusDto,
  ): Promise<ProductStatusResponseDto> {
    return this.products.updateStatus(ownerId, id, isActive);
  }

  @Patch(':id')
  @IsOrganizationOwner()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      allOf: [{ $ref: getSchemaPath(UpdateProductDto) }, productPhotoSchema],
    },
  })
  @UseInterceptors(ProductPhotoInterceptor)
  update(
    @CurrentUser('id') ownerId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateProductDto,
    @UploadedFile(productPhotoPipe) photo?: ProductPhoto,
  ): Promise<ProductResponseDto> {
    return this.products.update(ownerId, id, body, photo);
  }

  @Post()
  @IsOrganizationOwner()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      allOf: [{ $ref: getSchemaPath(CreateProductDto) }, productPhotoSchema],
    },
  })
  @UseInterceptors(ProductPhotoInterceptor)
  create(
    @CurrentUser('id') ownerId: string,
    @Body() body: CreateProductDto,
    @UploadedFile(productPhotoPipe) photo?: ProductPhoto,
  ): Promise<ProductResponseDto> {
    return this.products.create(ownerId, body, photo);
  }
}
