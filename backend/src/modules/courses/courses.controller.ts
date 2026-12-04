import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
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
  AssignCourseDto,
  CreateCourseDto,
  CreateCourseTopicDto,
  CreateLessonDto,
  ReviewProgressDto,
  UpdateCourseDto,
  UpdateLessonDto,
  UpdateCourseTopicDto,
  UpdateOwnProgressDto,
} from './dto/courses.dto';
import { CoursesService } from './courses.service';

@ApiTags('courses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(...USER_ROLES)
@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get()
  list(@Request() req: AuthenticatedRequest) {
    return this.coursesService.listCourses(req.user.userId);
  }

  @Post()
  create(@Request() req: AuthenticatedRequest, @Body() dto: CreateCourseDto) {
    return this.coursesService.createCourse(req.user.userId, dto);
  }

  @Get(':courseId')
  get(@Request() req: AuthenticatedRequest, @Param('courseId', ParseUUIDPipe) courseId: string) {
    return this.coursesService.getCourse(req.user.userId, courseId);
  }

  @Patch(':courseId')
  update(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() dto: UpdateCourseDto,
  ) {
    return this.coursesService.updateCourse(req.user.userId, courseId, dto);
  }

  @Delete(':courseId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ) {
    await this.coursesService.deleteCourse(req.user.userId, courseId);
  }

  @Post(':courseId/topics')
  createTopic(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() dto: CreateCourseTopicDto,
  ) {
    return this.coursesService.createTopic(req.user.userId, courseId, dto);
  }

  @Patch(':courseId/topics/:topicId')
  updateTopic(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Param('topicId', ParseUUIDPipe) topicId: string,
    @Body() dto: UpdateCourseTopicDto,
  ) {
    return this.coursesService.updateTopic(req.user.userId, courseId, topicId, dto);
  }

  @Delete(':courseId/topics/:topicId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteTopic(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Param('topicId', ParseUUIDPipe) topicId: string,
  ) {
    await this.coursesService.deleteTopic(req.user.userId, courseId, topicId);
  }

  @Post(':courseId/lessons')
  createLesson(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() dto: CreateLessonDto,
  ) {
    return this.coursesService.createLesson(req.user.userId, courseId, dto);
  }

  @Patch(':courseId/lessons/:lessonId')
  updateLesson(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Body() dto: UpdateLessonDto,
  ) {
    return this.coursesService.updateLesson(req.user.userId, courseId, lessonId, dto);
  }

  @Delete(':courseId/lessons/:lessonId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async archiveLesson(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
  ) {
    await this.coursesService.archiveLesson(req.user.userId, courseId, lessonId);
  }

  @Post(':courseId/assignments')
  assign(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() dto: AssignCourseDto,
  ) {
    return this.coursesService.assignCourseToUser(req.user.userId, courseId, dto.userId);
  }

  @Patch(':courseId/lessons/:lessonId/progress')
  updateProgress(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Body() dto: UpdateOwnProgressDto,
  ) {
    return this.coursesService.updateOwnProgress(req.user.userId, courseId, lessonId, dto);
  }

  @Get(':courseId/progress')
  listProgress(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ) {
    return this.coursesService.listCourseProgress(req.user.userId, courseId);
  }

  @Patch(':courseId/progress/:progressId/review')
  reviewProgress(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Param('progressId', ParseUUIDPipe) progressId: string,
    @Body() dto: ReviewProgressDto,
  ) {
    return this.coursesService.reviewProgress(req.user.userId, courseId, progressId, dto);
  }
}
