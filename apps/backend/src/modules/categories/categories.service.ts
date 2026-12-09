import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CategoriesRepository } from './categories.repository';
import type { CategoryResponseDto } from './dto/category-response.dto';
import type { CreateCategoryDto } from './dto/create-category.dto';
import type { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  CATEGORY_NOT_FOUND_MESSAGE = 'Категория не найдена.';
  CATEGORY_NAME_CONFLICT_MESSAGE =
    'Категория с таким названием уже существует.';

  constructor(private readonly categories: CategoriesRepository) {}

  async findAll(): Promise<CategoryResponseDto[]> {
    const categories = await this.categories.findAll();
    return categories;
  }

  async findOne(id: string): Promise<CategoryResponseDto> {
    const category = await this.categories.findById(id);
    if (!category) {
      throw new NotFoundException(this.CATEGORY_NOT_FOUND_MESSAGE);
    }

    return category;
  }

  async create({
    name,
    description = null,
  }: CreateCategoryDto): Promise<CategoryResponseDto> {
    if (await this.categories.existsByName(name)) {
      throw new ConflictException(this.CATEGORY_NAME_CONFLICT_MESSAGE);
    }

    const category = await this.categories.create({ name, description });
    return category;
  }

  async update(
    id: string,
    { name, description }: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    if (name === undefined && description === undefined) {
      throw new BadRequestException('Укажите название или описание категории.');
    }

    let category = await this.categories.findById(id);
    if (!category) {
      throw new NotFoundException(this.CATEGORY_NOT_FOUND_MESSAGE);
    }

    if (name !== undefined && (await this.categories.existsByName(name, id))) {
      throw new ConflictException(this.CATEGORY_NAME_CONFLICT_MESSAGE);
    }

    category = await this.categories.update(category, {
      name,
      description,
    });

    return category;
  }

  async remove(id: string): Promise<void> {
    if (!(await this.categories.existsById(id))) {
      throw new NotFoundException(this.CATEGORY_NOT_FOUND_MESSAGE);
    }

    await this.categories.remove(id);
  }
}
