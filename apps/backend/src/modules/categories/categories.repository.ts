import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Category } from './entities/category.entity';

type CategoryData = Pick<Category, 'name' | 'description'>;

@Injectable()
export class CategoriesRepository {
  constructor(
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
  ) {}

  findAll(): Promise<Category[]> {
    return this.categories.find({ order: { name: 'ASC' } });
  }

  findById(id: string): Promise<Category | null> {
    return this.categories.findOneBy({ id });
  }

  existsById(id: string): Promise<boolean> {
    return this.categories.existsBy({ id });
  }

  existsByName(name: string, exceptId?: string): Promise<boolean> {
    return this.categories.existsBy(
      exceptId === undefined ? { name } : { name, id: Not(exceptId) },
    );
  }

  create(data: CategoryData): Promise<Category> {
    return this.categories.save(this.categories.create(data));
  }

  update(category: Category, data: Partial<CategoryData>): Promise<Category> {
    this.categories.merge(category, data);

    return this.categories.save(category);
  }

  async remove(id: string): Promise<void> {
    const result = await this.categories.delete(id);
  }
}
