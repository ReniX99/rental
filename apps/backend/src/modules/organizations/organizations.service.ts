import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreateOrganizationDto } from './dto/create-organization.dto';
import type { OrganizationResponseDto } from './dto/organization-response.dto';
import { OrganizationsRepository } from './organizations.repository';

@Injectable()
export class OrganizationsService {
  constructor(private readonly organizations: OrganizationsRepository) {}

  existsForOwner(ownerId: string): Promise<boolean> {
    return this.organizations.existsByOwnerId(ownerId);
  }

  async getIdForOwner(ownerId: string): Promise<string> {
    const organization = await this.organizations.findIdByOwnerId(ownerId);
    if (!organization) {
      throw new NotFoundException('Организация не найдена.');
    }

    return organization.id;
  }

  async create(
    ownerId: string,
    { name, description = null, address, phone, email }: CreateOrganizationDto,
  ): Promise<OrganizationResponseDto> {
    if (await this.existsForOwner(ownerId)) {
      throw new ConflictException('У вас уже есть созданная организация.');
    }

    if (await this.organizations.existsByPhone(phone)) {
      throw new ConflictException(
        'Этот номер телефона уже используется другой организацией.',
      );
    }

    if (await this.organizations.existsByEmail(email)) {
      throw new ConflictException(
        'Этот адрес электронной почты уже используется другой организацией.',
      );
    }

    const organization = await this.organizations.create({
      ownerId,
      name,
      description,
      address,
      phone,
      email,
    });

    return {
      id: organization.id,
      ownerId: organization.ownerId,
      name: organization.name,
      description: organization.description,
      address: organization.address,
      phone: organization.phone,
      email: organization.email,
      createdAt: organization.createdAt,
    };
  }
}
