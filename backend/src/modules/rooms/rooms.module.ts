import { Module, forwardRef } from '@nestjs/common';
import { AuthorizationModule } from '@common/authorization/authorization.module';
import { DatabaseModule } from '@database/database.module';
import { GatewaysModule } from '@gateways/gateways.module';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';

@Module({
  imports: [DatabaseModule, AuthorizationModule, forwardRef(() => GatewaysModule)],
  controllers: [RoomsController],
  providers: [RoomsService],
  exports: [RoomsService],
})
export class RoomsModule {}
