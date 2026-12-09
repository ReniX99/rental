import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Post } from '@nestjs/common';
import { IsOrganizationOwner } from '../../common/decorators/roles.decorator';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import type { OrganizationResponseDto } from './dto/organization-response.dto';
import { OrganizationsService } from './organizations.service';

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizations: OrganizationsService) {}

  @Post()
  @IsOrganizationOwner()
  create(
    @CurrentUser('id') ownerId: string,
    @Body() body: CreateOrganizationDto,
  ): Promise<OrganizationResponseDto> {
    return this.organizations.create(ownerId, body);
  }
}
