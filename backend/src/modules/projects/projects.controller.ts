import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RoleGuard } from '@common/guards/role.guard';
import { Roles, USER_ROLES } from '@common/decorators/roles.decorator';
import type { AuthenticatedRequest } from '@common/types/authenticated-request';
import { AddProjectItemDto, CreateProjectDto } from './dto/projects.dto';
import { ProjectsService } from './projects.service';

@ApiTags('projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(...USER_ROLES)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: 'List personal projects' })
  listMine(@Request() req: AuthenticatedRequest) {
    return this.projectsService.listMine(req.user.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a private project' })
  create(@Request() req: AuthenticatedRequest, @Body() dto: CreateProjectDto) {
    return this.projectsService.create(req.user.userId, dto);
  }

  @Get('resources/courses')
  @ApiOperation({ summary: 'List course references available to projects' })
  listCourseReferences(@Request() req: AuthenticatedRequest) {
    return this.projectsService.listCourseReferences(req.user.userId);
  }

  @Get(':projectId')
  @ApiOperation({ summary: 'Get a project and its saved items' })
  getMine(
    @Request() req: AuthenticatedRequest,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ) {
    return this.projectsService.getMine(req.user.userId, projectId);
  }

  @Post(':projectId/items')
  @ApiOperation({ summary: 'Save a learning item to a project' })
  addItem(
    @Request() req: AuthenticatedRequest,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Body() dto: AddProjectItemDto,
  ) {
    return this.projectsService.addItem(req.user.userId, projectId, dto);
  }

  @Delete(':projectId/items/:itemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove an item from a project' })
  async deleteItem(
    @Request() req: AuthenticatedRequest,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Param('itemId', new ParseUUIDPipe()) itemId: string,
  ) {
    await this.projectsService.deleteItem(req.user.userId, projectId, itemId);
  }

  @Delete(':projectId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a private project' })
  async delete(
    @Request() req: AuthenticatedRequest,
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ) {
    await this.projectsService.delete(req.user.userId, projectId);
  }
}
