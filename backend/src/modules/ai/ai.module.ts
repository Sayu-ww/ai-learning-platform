import { Module } from '@nestjs/common';
import { AuthorizationModule } from '@common/authorization/authorization.module';
import { DatabaseModule } from '@database/database.module';
import { AIController } from './ai.controller';
import { AIService } from './ai.service';

@Module({
  imports: [DatabaseModule, AuthorizationModule],
  controllers: [AIController],
  providers: [AIService],
  exports: [AIService],
})
export class AIModule {}
