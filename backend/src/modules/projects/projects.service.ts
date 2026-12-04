import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';
import { DATABASE_CONNECTION, type Database } from '@database/database.module';
import { CoursesService } from '@modules/courses/courses.service';
import * as schema from '@database/schemas';
import type { AddProjectItemDto, CreateProjectDto } from './dto/projects.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: Database,
    private readonly coursesService: CoursesService,
  ) {}

  async listMine(userId: string) {
    return this.db.query.projects.findMany({
      where: eq(schema.projects.ownerId, userId),
      orderBy: (projects, { desc }) => [desc(projects.updatedAt)],
    });
  }

  async listCourseReferences(userId: string) {
    const accessibleCourses = await this.coursesService.listCourses(userId);
    if (!accessibleCourses.length) return [];

    const rows = await this.db
      .select({
        courseId: schema.courses.id,
        courseTitle: schema.courses.title,
        lessonId: schema.lessons.id,
        lessonTitle: schema.lessons.title,
      })
      .from(schema.courses)
      .leftJoin(schema.lessons, eq(schema.lessons.courseId, schema.courses.id))
      .where(
        inArray(
          schema.courses.id,
          accessibleCourses.map(({ id }) => id),
        ),
      )
      .orderBy(schema.courses.title, schema.lessons.order);

    const references = new Map<
      string,
      { id: string; title: string; lessons: Array<{ id: string; title: string }> }
    >();
    for (const row of rows) {
      const course = references.get(row.courseId) ?? {
        id: row.courseId,
        title: row.courseTitle,
        lessons: [],
      };
      if (row.lessonId && row.lessonTitle) {
        course.lessons.push({ id: row.lessonId, title: row.lessonTitle });
      }
      references.set(row.courseId, course);
    }
    return [...references.values()];
  }

  async create(userId: string, dto: CreateProjectDto) {
    const name = dto.name.trim();
    if (!name) throw new BadRequestException('Project name cannot be empty');
    const [project] = await this.db
      .insert(schema.projects)
      .values({
        ownerId: userId,
        name,
        description: dto.description?.trim() || null,
      })
      .returning();
    return project;
  }

  async getMine(userId: string, projectId: string) {
    const project = await this.db.query.projects.findFirst({
      where: and(eq(schema.projects.id, projectId), eq(schema.projects.ownerId, userId)),
      with: {
        items: {
          with: {
            file: true,
            message: {
              with: {
                attachments: {
                  with: { file: true },
                },
              },
            },
            course: true,
            lesson: true,
            room: true,
          },
        },
      },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const accessibleItems: typeof project.items = [];
    for (const item of project.items) {
      if (item.courseId && !(await this.coursesService.hasCourseAccess(userId, item.courseId))) {
        continue;
      }
      accessibleItems.push(item);
    }

    return {
      ...project,
      items: accessibleItems.map(({ file, message, room, ...item }) => ({
        ...item,
        file: file
          ? {
              id: file.id,
              filename: file.filename,
              mimeType: file.mimeType,
              size: file.size,
            }
          : null,
        message: message
          ? {
              id: message.id,
              content: message.content,
              attachments: message.attachments.map(({ file: attachmentFile }) =>
                attachmentFile
                  ? {
                      id: attachmentFile.id,
                      filename: attachmentFile.filename,
                      mimeType: attachmentFile.mimeType,
                      size: attachmentFile.size,
                    }
                  : null,
              ),
            }
          : null,
        room: room ? { id: room.id, name: room.name } : null,
      })),
    };
  }

  async addItem(userId: string, projectId: string, dto: AddProjectItemDto) {
    await this.requireProjectOwner(userId, projectId);

    const references = {
      fileId: null as string | null,
      messageId: null as string | null,
      courseId: null as string | null,
      lessonId: null as string | null,
      roomId: null as string | null,
      videoUrl: null as string | null,
    };

    if (dto.roomId) {
      await this.requireRoomParticipant(userId, dto.roomId);
      references.roomId = dto.roomId;
    }

    if (dto.type === 'file') {
      if (!dto.fileId) throw new BadRequestException('A fileId is required');
      const file = await this.db.query.files.findFirst({
        where: and(eq(schema.files.id, dto.fileId), eq(schema.files.uploadedBy, userId)),
      });
      if (!file) throw new NotFoundException('File not found in your library');
      references.fileId = file.id;
    } else if (dto.type === 'room_message') {
      if (!dto.messageId) throw new BadRequestException('A messageId is required');
      const message = await this.db.query.messages.findFirst({
        where: eq(schema.messages.id, dto.messageId),
      });
      if (!message?.roomId) throw new NotFoundException('Room message not found');
      await this.requireRoomParticipant(userId, message.roomId);
      if (dto.roomId && dto.roomId !== message.roomId) {
        throw new BadRequestException('The message does not belong to this room');
      }
      references.messageId = message.id;
      references.roomId = message.roomId;
    } else if (dto.type === 'course') {
      if (!dto.courseId) throw new BadRequestException('A courseId is required');
      const course = await this.coursesService.getCourse(userId, dto.courseId);
      if (dto.lessonId) {
        const lesson = await this.db.query.lessons.findFirst({
          where: and(
            eq(schema.lessons.id, dto.lessonId),
            eq(schema.lessons.courseId, dto.courseId),
          ),
        });
        if (!lesson) throw new NotFoundException('Lesson not found in this course');
        references.lessonId = lesson.id;
      }
      references.courseId = course.id;
    } else if (dto.type === 'video') {
      if (!dto.roomId || !dto.videoUrl) {
        throw new BadRequestException('A roomId and videoUrl are required');
      }
      const room = await this.db.query.rooms.findFirst({
        where: eq(schema.rooms.id, dto.roomId),
      });
      if (!room || room.currentVideoUrl !== dto.videoUrl) {
        throw new BadRequestException('The video is no longer current in this room');
      }
      await this.requireRoomParticipant(userId, dto.roomId);
      references.roomId = room.id;
      references.videoUrl = room.currentVideoUrl;
    } else if (!dto.content?.trim()) {
      throw new BadRequestException('Content is required for notes and AI responses');
    }

    const [item] = await this.db
      .insert(schema.projectItems)
      .values({
        projectId,
        type: dto.type,
        title: dto.title?.trim() || null,
        content: dto.content?.trim() || null,
        ...references,
      })
      .returning();

    await this.db
      .update(schema.projects)
      .set({ updatedAt: new Date() })
      .where(eq(schema.projects.id, projectId));

    return item;
  }

  async deleteItem(userId: string, projectId: string, itemId: string) {
    await this.requireProjectOwner(userId, projectId);
    const [deleted] = await this.db
      .delete(schema.projectItems)
      .where(and(eq(schema.projectItems.id, itemId), eq(schema.projectItems.projectId, projectId)))
      .returning({ id: schema.projectItems.id });
    if (!deleted) throw new NotFoundException('Project item not found');
    await this.db
      .update(schema.projects)
      .set({ updatedAt: new Date() })
      .where(eq(schema.projects.id, projectId));
  }

  async delete(userId: string, projectId: string) {
    await this.requireProjectOwner(userId, projectId);
    await this.db.delete(schema.projects).where(eq(schema.projects.id, projectId));
  }

  private async requireProjectOwner(userId: string, projectId: string) {
    const project = await this.db.query.projects.findFirst({
      where: and(eq(schema.projects.id, projectId), eq(schema.projects.ownerId, userId)),
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  private async requireRoomParticipant(userId: string, roomId: string) {
    const participation = await this.db.query.roomParticipants.findFirst({
      where: and(
        eq(schema.roomParticipants.roomId, roomId),
        eq(schema.roomParticipants.userId, userId),
      ),
    });
    if (!participation) {
      throw new ForbiddenException('Join the room before saving its content');
    }
  }
}
