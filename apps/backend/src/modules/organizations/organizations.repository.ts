import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';

@Injectable()
export class OrganizationsRepository {
  constructor(
    @InjectRepository(Organization)
    private readonly organizations: Repository<Organization>,
  ) {}

  existsByOwnerId(ownerId: string): Promise<boolean> {
    return this.organizations.existsBy({ ownerId });
  }

  existsByPhone(phone: string): Promise<boolean> {
    return this.organizations.existsBy({ phone });
  }

  existsByEmail(email: string): Promise<boolean> {
    return this.organizations.existsBy({ email });
  }

  create(
    data: Pick<
      Organization,
      'ownerId' | 'name' | 'description' | 'address' | 'phone' | 'email'
    >,
  ): Promise<Organization> {
    return this.organizations.save(this.organizations.create(data));
  }
}
