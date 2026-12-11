import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';

type OrganizationDetails = Pick<
  Organization,
  'name' | 'description' | 'address' | 'phone' | 'email'
>;

@Injectable()
export class OrganizationsRepository {
  constructor(
    @InjectRepository(Organization)
    private readonly organizations: Repository<Organization>,
  ) {}

  existsByOwnerId(ownerId: string): Promise<boolean> {
    return this.organizations.existsBy({ ownerId });
  }

  findIdByOwnerId(ownerId: string): Promise<Organization | null> {
    return this.organizations.findOne({
      select: { id: true },
      where: { ownerId },
    });
  }

  existsByPhone(phone: string, excludeId?: string): Promise<boolean> {
    return this.organizations.existsBy(
      excludeId ? { phone, id: Not(excludeId) } : { phone },
    );
  }

  existsByEmail(email: string, excludeId?: string): Promise<boolean> {
    return this.organizations.existsBy(
      excludeId ? { email, id: Not(excludeId) } : { email },
    );
  }

  create(
    data: OrganizationDetails & Pick<Organization, 'ownerId'>,
  ): Promise<Organization> {
    return this.organizations.save(this.organizations.create(data));
  }

  updateByOwnerId(
    ownerId: string,
    changes: Partial<OrganizationDetails>,
  ): Promise<Organization | null> {
    return this.organizations.manager.transaction(async (manager) => {
      const organizations = manager.getRepository(Organization);
      const where = { ownerId };
      const result = await organizations.update(where, changes);
      if (result.affected !== 1) return null;
      return organizations.findOneByOrFail(where);
    });
  }
}
