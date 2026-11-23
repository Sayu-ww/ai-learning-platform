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
import type { AuthenticatedRequest } from '@common/types/authenticated-request';
import {
  FilesService,
  MAX_FILE_SIZE_BYTES,
  type UploadedFile as FileUpload,
} from './files.service';

@ApiTags('files')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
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
}
