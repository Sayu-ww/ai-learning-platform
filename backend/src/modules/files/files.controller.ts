import {
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Request,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RoleGuard } from '@common/guards/role.guard';
import { Roles, USER_ROLES } from '@common/decorators/roles.decorator';
import type { AuthenticatedRequest } from '@common/types/authenticated-request';
import {
  FilesService,
  MAX_FILE_SIZE_BYTES,
  MAX_MARKDOWN_IMAGE_SIZE_BYTES,
  type UploadedFile as FileUpload,
} from './files.service';

@ApiTags('files')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(...USER_ROLES)
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a file to the private library' })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_FILE_SIZE_BYTES } }))
  upload(@Request() req: AuthenticatedRequest, @UploadedFile() file: FileUpload | undefined) {
    return this.filesService.upload(req.user.userId, file);
  }

  @Get('my')
  @ApiOperation({ summary: 'List files in the personal library' })
  listMine(@Request() req: AuthenticatedRequest) {
    return this.filesService.listMine(req.user.userId);
  }

  @Get('organization/:branchId')
  @ApiOperation({ summary: 'List files shared with an organization branch' })
  listOrganizationFiles(
    @Request() req: AuthenticatedRequest,
    @Param('branchId', new ParseUUIDPipe()) branchId: string,
  ) {
    return this.filesService.listOrganizationFiles(req.user.userId, branchId);
  }

  @Post('organization/:branchId')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a file to an organization branch' })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_FILE_SIZE_BYTES } }))
  uploadToOrganization(
    @Request() req: AuthenticatedRequest,
    @Param('branchId', new ParseUUIDPipe()) branchId: string,
    @UploadedFile() file: FileUpload | undefined,
  ) {
    return this.filesService.uploadToOrganization(req.user.userId, branchId, file);
  }

  @Post('courses/:courseId/topics/:topicId/markdown-images')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a Markdown image to a course topic' })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_MARKDOWN_IMAGE_SIZE_BYTES } }))
  uploadMarkdownImage(
    @Request() req: AuthenticatedRequest,
    @Param('courseId', new ParseUUIDPipe()) courseId: string,
    @Param('topicId', new ParseUUIDPipe()) topicId: string,
    @UploadedFile() file: FileUpload | undefined,
  ) {
    return this.filesService.uploadMarkdownImage(req.user.userId, courseId, topicId, file);
  }

  @Get(':fileId/download')
  @Header('X-Content-Type-Options', 'nosniff')
  @ApiOperation({ summary: 'Download an owned or room-attached file' })
  async download(
    @Request() req: AuthenticatedRequest,
    @Param('fileId', new ParseUUIDPipe()) fileId: string,
  ) {
    const { file, stream } = await this.filesService.getDownload(req.user.userId, fileId);
    const filename = encodeURIComponent(file.filename).replace(/['()*]/g, (character) => {
      return `%${character.charCodeAt(0).toString(16).toUpperCase()}`;
    });
    return new StreamableFile(stream, {
      type: file.mimeType,
      disposition: `attachment; filename*=UTF-8''${filename}`,
    });
  }

  @Post(':fileId/save')
  @ApiOperation({ summary: 'Copy an accessible room attachment to the personal library' })
  saveToMine(
    @Request() req: AuthenticatedRequest,
    @Param('fileId', new ParseUUIDPipe()) fileId: string,
  ) {
    return this.filesService.saveToMine(req.user.userId, fileId);
  }

  @Delete(':fileId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an owned file' })
  async deleteMine(
    @Request() req: AuthenticatedRequest,
    @Param('fileId', new ParseUUIDPipe()) fileId: string,
  ) {
    await this.filesService.deleteMine(req.user.userId, fileId);
  }

  @Delete('organization/:branchId/:fileId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an organization file you uploaded or administer' })
  async deleteOrganizationFile(
    @Request() req: AuthenticatedRequest,
    @Param('branchId', new ParseUUIDPipe()) branchId: string,
    @Param('fileId', new ParseUUIDPipe()) fileId: string,
  ) {
    await this.filesService.deleteOrganizationFile(req.user.userId, branchId, fileId);
  }
}
