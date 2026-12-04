import { Module } from '@nestjs/common';
import { AuthorizationModule } from '@common/authorization/authorization.module';
import { CoursesModule } from '@modules/courses/courses.module';
import { DatabaseModule } from '@database/database.module';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';

@Module({
  imports: [DatabaseModule, CoursesModule, AuthorizationModule],
  controllers: [ProjectsController],
  providers: [ProjectsService],
})
export class ProjectsModule {}
