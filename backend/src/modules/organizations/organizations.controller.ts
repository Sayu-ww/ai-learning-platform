import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '@common/types/authenticated-request';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { RoleGuard } from '@common/guards/role.guard';
import { Roles, USER_ROLES } from '@common/decorators/roles.decorator';
import {
  CreateBranchDto,
  CreateJoinCodeDto,
  CreateOrganizationDto,
  JoinOrganizationDto,
  ReviewMembershipDto,
  UpdateBranchDto,
  UpdateMemberRoleDto,
  UpdateOrganizationDto,
} from './dto/organizations.dto';
import { OrganizationsService } from './organizations.service';

@ApiTags('organizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(...USER_ROLES)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get('spaces')
  listSpaces(@Request() req: AuthenticatedRequest) {
    return this.organizationsService.listSpaces(req.user.userId);
  }

  @Get('branches/:branchId/participants')
  listBranchParticipants(
    @Request() req: AuthenticatedRequest,
    @Param('branchId') branchId: string,
  ) {
    return this.organizationsService.listBranchParticipants(req.user.userId, branchId);
  }

  @Post()
  create(@Request() req: AuthenticatedRequest, @Body() dto: CreateOrganizationDto) {
    return this.organizationsService.create(req.user.userId, dto);
  }

  @Post('join/preview')
  previewJoin(@Body() dto: JoinOrganizationDto) {
    return this.organizationsService.previewJoinCode(dto.code);
  }

  @Post('join')
  join(@Request() req: AuthenticatedRequest, @Body() dto: JoinOrganizationDto) {
    return this.organizationsService.join(req.user.userId, dto.code);
  }

  @Patch(':organizationId')
  updateOrganization(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Body() dto: UpdateOrganizationDto,
  ) {
    return this.organizationsService.updateOrganization(req.user.userId, organizationId, dto.name);
  }

  @Post(':organizationId/branches')
  createBranch(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Body() dto: CreateBranchDto,
  ) {
    return this.organizationsService.createBranch(req.user.userId, organizationId, dto);
  }

  @Patch(':organizationId/branches/:branchId')
  updateBranch(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Body() dto: UpdateBranchDto,
  ) {
    return this.organizationsService.updateBranch(req.user.userId, organizationId, branchId, dto);
  }

  @Delete(':organizationId/branches/:branchId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async archiveBranch(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
  ) {
    await this.organizationsService.archiveBranch(req.user.userId, organizationId, branchId);
  }

  @Post(':organizationId/branches/:branchId/join-codes')
  createJoinCode(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Body() dto: CreateJoinCodeDto,
  ) {
    return this.organizationsService.createJoinCode(req.user.userId, organizationId, branchId, dto);
  }

  @Get(':organizationId/branches/:branchId/join-codes')
  listJoinCodes(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
  ) {
    return this.organizationsService.listJoinCodes(req.user.userId, organizationId, branchId);
  }

  @Delete(':organizationId/join-codes/:codeId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async revokeJoinCode(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Param('codeId') codeId: string,
  ) {
    await this.organizationsService.revokeJoinCode(req.user.userId, organizationId, codeId);
  }

  @Get(':organizationId/members')
  listMembers(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
  ) {
    return this.organizationsService.listMembers(req.user.userId, organizationId);
  }

  @Patch(':organizationId/members/:membershipId')
  updateMemberRole(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Param('membershipId') membershipId: string,
    @Body() dto: UpdateMemberRoleDto,
  ) {
    return this.organizationsService.updateMemberRole(
      req.user.userId,
      organizationId,
      membershipId,
      dto.role,
    );
  }

  @Patch(':organizationId/members/:membershipId/review')
  reviewMembership(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Param('membershipId') membershipId: string,
    @Body() dto: ReviewMembershipDto,
  ) {
    return this.organizationsService.reviewMembership(
      req.user.userId,
      organizationId,
      membershipId,
      dto.approved,
    );
  }

  @Post(':organizationId/members/:membershipId/promote')
  promoteMemberToAdmin(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Param('membershipId') membershipId: string,
  ) {
    return this.organizationsService.promoteMemberToAdmin(
      req.user.userId,
      organizationId,
      membershipId,
    );
  }

  @Delete(':organizationId/members/:membershipId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeMember(
    @Request() req: AuthenticatedRequest,
    @Param('organizationId') organizationId: string,
    @Param('membershipId') membershipId: string,
  ) {
    await this.organizationsService.removeMember(req.user.userId, organizationId, membershipId);
  }
}
