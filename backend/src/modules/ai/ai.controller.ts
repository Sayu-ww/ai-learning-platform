import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '@common/types/authenticated-request';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { RoleGuard } from '@common/guards/role.guard';
import { Roles, USER_ROLES } from '@common/decorators/roles.decorator';
import {
  AIChatRequestDto,
  UpdateOrganizationAISettingsDto,
  UpdateRoomAISettingsDto,
  UpdateRoomAIUserAccessDto,
} from './dto/ai.dto';
import { AIService } from './ai.service';

@ApiTags('ai')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(...USER_ROLES)
@Controller('ai')
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Get('catalog')
  listModels(
    @Request() req: AuthenticatedRequest,
    @Query('roomId', new ParseUUIDPipe({ optional: true })) roomId?: string,
  ) {
    return this.aiService.listModels(req.user.userId, roomId);
  }

  @Post('chat')
  chat(@Request() req: AuthenticatedRequest, @Body() dto: AIChatRequestDto) {
    return this.aiService.chat(req.user.userId, dto);
  }

  @Get('organizations/:organizationId/settings')
  getOrganizationSettings(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId', ParseUUIDPipe) organizationId: string,
  ) {
    return this.aiService.getOrganizationSettings(req.user.userId, organizationId);
  }

  @Patch('organizations/:organizationId/settings')
  updateOrganizationSettings(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId', ParseUUIDPipe) organizationId: string,
    @Body() dto: UpdateOrganizationAISettingsDto,
  ) {
    return this.aiService.updateOrganizationSettings(req.user.userId, organizationId, dto);
  }

  @Get('rooms/:roomId/access')
  getRoomAccess(
    @Request() req: AuthenticatedRequest,
    @Param('roomId', ParseUUIDPipe) roomId: string,
  ) {
    return this.aiService.getRoomAccess(req.user.userId, roomId);
  }

  @Patch('rooms/:roomId/access')
  updateRoomSettings(
    @Request() req: AuthenticatedRequest,
    @Param('roomId', ParseUUIDPipe) roomId: string,
    @Body() dto: UpdateRoomAISettingsDto,
  ) {
    return this.aiService.updateRoomSettings(req.user.userId, roomId, dto);
  }

  @Patch('rooms/:roomId/participants')
  updateRoomUserAccess(
    @Request() req: AuthenticatedRequest,
    @Param('roomId', ParseUUIDPipe) roomId: string,
    @Body() dto: UpdateRoomAIUserAccessDto,
  ) {
    return this.aiService.updateRoomUserAccess(req.user.userId, roomId, dto);
  }
}
