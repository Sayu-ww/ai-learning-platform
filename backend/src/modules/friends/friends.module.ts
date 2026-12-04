import { Module } from '@nestjs/common';
import { AuthorizationModule } from '@common/authorization/authorization.module';
import { DatabaseModule } from '@database/database.module';
import { FriendsController } from './friends.controller';
import { FriendsService } from './friends.service';

@Module({
  imports: [DatabaseModule, AuthorizationModule],
  controllers: [FriendsController],
  providers: [FriendsService],
  exports: [FriendsService],
})
export class FriendsModule {}
