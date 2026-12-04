import { Module } from '@nestjs/common';
import { AuthorizationModule } from '@common/authorization/authorization.module';
import { DatabaseModule } from '@database/database.module';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';

@Module({
  imports: [DatabaseModule, AuthorizationModule],
  controllers: [CoursesController],
  providers: [CoursesService],
  exports: [CoursesService],
})
export class CoursesModule {}
