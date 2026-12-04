import { Module } from '@nestjs/common';
import { AuthorizationModule } from '@common/authorization/authorization.module';
import { DatabaseModule } from '@database/database.module';
import { OrganizationsController } from './organizations.controller';
import { OrganizationsService } from './organizations.service';

@Module({
  imports: [DatabaseModule, AuthorizationModule],
  controllers: [OrganizationsController],
  providers: [OrganizationsService],
  exports: [OrganizationsService],
})
export class OrganizationsModule {}
