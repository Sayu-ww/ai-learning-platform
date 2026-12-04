import { randomUUID } from 'crypto';
import { basename } from 'path';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  PayloadTooLargeException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Inject } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { Client, CopyConditions } from 'minio';
import { DATABASE_CONNECTION, type Database } from '@database/database.module';
import * as schema from '@database/schemas';
import { CoursesService } from '@modules/courses/courses.service';

export const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;
export const MAX_MARKDOWN_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const MARKDOWN_IMAGE_TYPES = new Set([
  'image/avif',
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export interface UploadedFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

@Injectable()
export class FilesService implements OnModuleInit {
  private readonly logger = new Logger(FilesService.name);
  private readonly client: Client;
  private readonly bucket: string;

  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: Database,
    config: ConfigService,
    private readonly coursesService: CoursesService,
  ) {
    this.bucket = config.get<string>('MINIO_BUCKET') || 'uploads';
    this.client = new Client({
      endPoint: config.get<string>('MINIO_ENDPOINT') || 'localhost',
      port: Number(config.get<string>('MINIO_PORT') || 9000),
      useSSL: config.get<string>('MINIO_USE_SSL') === 'true',
      accessKey: config.get<string>('MINIO_ACCESS_KEY') || '',
      secretKey: config.get<string>('MINIO_SECRET_KEY') || '',
    });
  }

  async onModuleInit() {
    if (!(await this.client.bucketExists(this.bucket))) {
      await this.client.makeBucket(this.bucket);
    }
  }

  async upload(
    userId: string,
    file: UploadedFile | undefined,
    branchId?: string,
    courseTopicId?: string,
  ) {
    if (branchId) await this.assertBranchAccess(userId, branchId);
    if (!file || file.size === 0) {
      throw new BadRequestException('Select a non-empty file to upload');
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new PayloadTooLargeException('File exceeds the 100 MB size limit');
    }

    const filename = basename(file.originalname.replace(/\\/g, '/')).slice(0, 255);
    const storagePath = randomUUID();
    const mimeType = /^[\w!#$&^.+-]+\/[\w!#$&^.+-]+$/.test(file.mimetype)
      ? file.mimetype.slice(0, 100)
      : 'application/octet-stream';

    await this.client.putObject(this.bucket, storagePath, file.buffer, file.size, {
      'Content-Type': mimeType,
    });

    try {
      const [created] = await this.db
        .insert(schema.files)
        .values({
          filename: filename || 'upload',
          mimeType,
          size: file.size,
          storagePath,
          uploadedBy: userId,
          branchId: branchId ?? null,
          courseTopicId: courseTopicId ?? null,
        })
        .returning();

      return this.toPublicFile(created);
    } catch (error) {
      try {
        await this.client.removeObject(this.bucket, storagePath);
      } catch (cleanupError) {
        this.logger.error(`Could not clean up uploaded object ${storagePath}`, cleanupError);
      }
      throw error;
    }
  }

  async listMine(userId: string) {
    const ownedFiles = await this.db.query.files.findMany({
      where: and(
        eq(schema.files.uploadedBy, userId),
        isNull(schema.files.branchId),
        isNull(schema.files.courseTopicId),
      ),
      orderBy: (files, { desc }) => [desc(files.createdAt)],
    });
    return ownedFiles.map((file) => this.toPublicFile(file));
  }

  async listOrganizationFiles(userId: string, branchId: string) {
    await this.assertBranchAccess(userId, branchId);
    const sharedFiles = await this.db.query.files.findMany({
      where: eq(schema.files.branchId, branchId),
      orderBy: (files, { desc }) => [desc(files.createdAt)],
    });
    return sharedFiles.map((file) => this.toPublicFile(file));
  }

  async uploadToOrganization(userId: string, branchId: string, file: UploadedFile | undefined) {
    return this.upload(userId, file, branchId);
  }

  async uploadMarkdownImage(
    userId: string,
    courseId: string,
    topicId: string,
    file: UploadedFile | undefined,
  ) {
    await this.coursesService.assertTopicManager(userId, courseId, topicId);
    if (!file || file.size === 0) {
      throw new BadRequestException('Select a non-empty image to upload');
    }
    if (file.size > MAX_MARKDOWN_IMAGE_SIZE_BYTES) {
      throw new PayloadTooLargeException('Markdown images must be 10 MB or smaller');
    }
    if (!MARKDOWN_IMAGE_TYPES.has(file.mimetype)) {
      throw new BadRequestException('Choose a PNG, JPEG, GIF, WebP, or AVIF image');
    }
    return this.upload(userId, file, undefined, topicId);
  }

  async getDownload(userId: string, fileId: string) {
    const file = await this.findAccessibleFile(userId, fileId);

    return {
      file: this.toPublicFile(file),
      stream: await this.client.getObject(this.bucket, file.storagePath),
    };
  }

  async saveToMine(userId: string, fileId: string) {
    const source = await this.findAccessibleFile(userId, fileId);
    if (source.uploadedBy === userId && !source.branchId && !source.courseTopicId) {
      return this.toPublicFile(source);
    }

    const storagePath = randomUUID();
    await this.client.copyObject(
      this.bucket,
      storagePath,
      `/${this.bucket}/${source.storagePath}`,
      new CopyConditions(),
    );
    try {
      const [saved] = await this.db
        .insert(schema.files)
        .values({
          filename: source.filename,
          mimeType: source.mimeType,
          size: source.size,
          storagePath,
          uploadedBy: userId,
        })
        .returning();
      return this.toPublicFile(saved);
    } catch (error) {
      try {
        await this.client.removeObject(this.bucket, storagePath);
      } catch (cleanupError) {
        this.logger.error(`Could not clean up copied object ${storagePath}`, cleanupError);
      }
      throw error;
    }
  }

  async deleteMine(userId: string, fileId: string) {
    const file = await this.db.query.files.findFirst({
      where: and(
        eq(schema.files.id, fileId),
        eq(schema.files.uploadedBy, userId),
        isNull(schema.files.branchId),
        isNull(schema.files.courseTopicId),
      ),
    });
    if (!file) {
      throw new NotFoundException('File not found');
    }
    await this.assertNotActiveCourseMaterial(fileId);

    await this.client.removeObject(this.bucket, file.storagePath);
    await this.db.delete(schema.files).where(eq(schema.files.id, fileId));
  }

  async deleteOrganizationFile(userId: string, branchId: string, fileId: string) {
    const file = await this.db.query.files.findFirst({
      where: and(eq(schema.files.id, fileId), eq(schema.files.branchId, branchId)),
    });
    if (!file) throw new NotFoundException('File not found');
    const isOrganizationAdmin = await this.assertBranchAccess(userId, branchId);
    if (file.uploadedBy !== userId && !isOrganizationAdmin) {
      throw new ForbiddenException('You can delete only your own organization files.');
    }

    await this.assertNotActiveCourseMaterial(fileId);
    await this.client.removeObject(this.bucket, file.storagePath);
    await this.db.delete(schema.files).where(eq(schema.files.id, fileId));
  }

  private async assertNotActiveCourseMaterial(fileId: string) {
    const [activeCourseMaterial] = await this.db
      .select({ id: schema.lessons.id })
      .from(schema.lessons)
      .where(and(eq(schema.lessons.fileId, fileId), isNull(schema.lessons.archivedAt)))
      .limit(1);
    if (activeCourseMaterial) {
      throw new ForbiddenException('Archive the learning material before deleting this file.');
    }
  }

  private toPublicFile(file: typeof schema.files.$inferSelect) {
    return {
      id: file.id,
      filename: file.filename,
      mimeType: file.mimeType,
      size: file.size,
      uploadedBy: file.uploadedBy,
      branchId: file.branchId,
      createdAt: file.createdAt,
    };
  }

  private async findAccessibleFile(userId: string, fileId: string) {
    const file = await this.db.query.files.findFirst({
      where: eq(schema.files.id, fileId),
    });
    if (!file) throw new NotFoundException('File not found');
    if (file.courseTopicId) {
      if (!(await this.coursesService.canAccessMaterialFile(userId, fileId))) {
        throw new ForbiddenException('You cannot access this file');
      }
      return file;
    }
    if (file.branchId) {
      await this.assertBranchAccess(userId, file.branchId);
      return file;
    }
    if (file.uploadedBy === userId) return file;

    const [access] = await this.db
      .select({ id: schema.messageAttachments.id })
      .from(schema.messageAttachments)
      .innerJoin(schema.messages, eq(schema.messageAttachments.messageId, schema.messages.id))
      .innerJoin(
        schema.roomParticipants,
        and(
          eq(schema.messages.roomId, schema.roomParticipants.roomId),
          eq(schema.roomParticipants.userId, userId),
        ),
      )
      .where(eq(schema.messageAttachments.fileId, fileId))
      .limit(1);

    if (!access && !(await this.coursesService.canAccessMaterialFile(userId, fileId))) {
      throw new ForbiddenException('You cannot access this file');
    }
    return file;
  }

  private async assertBranchAccess(userId: string, branchId: string) {
    const branch = await this.db.query.organizationBranches.findFirst({
      where: eq(schema.organizationBranches.id, branchId),
    });
    if (!branch || branch.archivedAt) throw new NotFoundException('Organization branch not found');

    const [membership] = await this.db
      .select({ id: schema.organizationMemberships.id })
      .from(schema.organizationMemberships)
      .where(
        and(
          eq(schema.organizationMemberships.branchId, branchId),
          eq(schema.organizationMemberships.userId, userId),
          eq(schema.organizationMemberships.status, 'active'),
        ),
      )
      .limit(1);
    const [administrator] = await this.db
      .select({ id: schema.organizationAdministrators.id })
      .from(schema.organizationAdministrators)
      .where(
        and(
          eq(schema.organizationAdministrators.organizationId, branch.organizationId),
          eq(schema.organizationAdministrators.userId, userId),
        ),
      )
      .limit(1);

    if (!membership && !administrator) {
      throw new ForbiddenException('You do not belong to this organization branch.');
    }
    return Boolean(administrator);
  }
}
