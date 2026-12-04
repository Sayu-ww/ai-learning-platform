import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, asc, eq, inArray, isNull } from 'drizzle-orm';
import { DATABASE_CONNECTION, type Database } from '@database/database.module';
import * as schema from '@database/schemas';
import type {
  CreateCourseDto,
  CreateCourseTopicDto,
  CreateLessonDto,
  ReviewProgressDto,
  UpdateCourseDto,
  UpdateLessonDto,
  UpdateCourseTopicDto,
  UpdateOwnProgressDto,
} from './dto/courses.dto';

@Injectable()
export class CoursesService {
  constructor(@Inject(DATABASE_CONNECTION) private readonly db: Database) {}

  async listCourses(userId: string) {
    const [personalCourses, memberships, adminBranches, assignments] = await Promise.all([
      this.db
        .select()
        .from(schema.courses)
        .where(and(eq(schema.courses.creatorId, userId), isNull(schema.courses.branchId))),
      this.db
        .select({ branchId: schema.organizationMemberships.branchId })
        .from(schema.organizationMemberships)
        .where(
          and(
            eq(schema.organizationMemberships.userId, userId),
            eq(schema.organizationMemberships.status, 'active'),
          ),
        ),
      this.db
        .select({ branchId: schema.organizationBranches.id })
        .from(schema.organizationAdministrators)
        .innerJoin(
          schema.organizationBranches,
          eq(
            schema.organizationBranches.organizationId,
            schema.organizationAdministrators.organizationId,
          ),
        )
        .where(eq(schema.organizationAdministrators.userId, userId)),
      this.db
        .select({ courseId: schema.courseAssignments.courseId })
        .from(schema.courseAssignments)
        .where(eq(schema.courseAssignments.userId, userId)),
    ]);

    const branchIds = [
      ...new Set([...memberships, ...adminBranches].map(({ branchId }) => branchId)),
    ];
    const assignedCourseIds = assignments.map(({ courseId }) => courseId);
    const candidates = new Map(personalCourses.map((course) => [course.id, course]));

    if (branchIds.length) {
      const branchCourses = await this.db
        .select()
        .from(schema.courses)
        .where(inArray(schema.courses.branchId, branchIds));
      branchCourses.forEach((course) => candidates.set(course.id, course));
    }
    if (assignedCourseIds.length) {
      const assignedCourses = await this.db
        .select()
        .from(schema.courses)
        .where(inArray(schema.courses.id, assignedCourseIds));
      assignedCourses.forEach((course) => candidates.set(course.id, course));
    }

    const accessible = await Promise.all(
      [...candidates.values()].map(async (course) =>
        (await this.getCourseRole(userId, course)) ? course : null,
      ),
    );
    return accessible
      .filter((course): course is NonNullable<typeof course> => course !== null)
      .sort((left, right) => right.updatedAt.getTime() - left.updatedAt.getTime());
  }

  async getCourse(userId: string, courseId: string) {
    const course = await this.findCourse(courseId);
    const role = await this.assertCourseAccess(userId, course);
    const [topicRows, materialRows] = await Promise.all([
      this.db.query.courseTopics.findMany({
        where: and(
          eq(schema.courseTopics.courseId, courseId),
          isNull(schema.courseTopics.archivedAt),
        ),
        orderBy: (topics, { asc }) => [asc(topics.order), asc(topics.createdAt)],
      }),
      this.db
        .select({ lesson: schema.lessons, fileName: schema.files.filename })
        .from(schema.lessons)
        .leftJoin(schema.files, eq(schema.lessons.fileId, schema.files.id))
        .where(and(eq(schema.lessons.courseId, courseId), isNull(schema.lessons.archivedAt)))
        .orderBy(asc(schema.lessons.order), asc(schema.lessons.createdAt)),
    ]);
    const materials = materialRows.map(({ lesson, fileName }) => ({ ...lesson, fileName }));
    const progress = materials.length
      ? await this.db
          .select()
          .from(schema.lessonProgress)
          .where(
            and(
              eq(schema.lessonProgress.userId, userId),
              inArray(
                schema.lessonProgress.lessonId,
                materials.map(({ id }) => id),
              ),
            ),
          )
      : [];
    const historyRows = await this.getProgressHistory(progress.map(({ id }) => id));
    const historyByProgress = new Map<string, typeof historyRows>();
    historyRows.forEach((entry) => {
      const current = historyByProgress.get(entry.progressId) ?? [];
      current.push(entry);
      historyByProgress.set(entry.progressId, current);
    });
    const progressByLesson = new Map(progress.map((entry) => [entry.lessonId, entry]));
    const courseProgress = materials.map((material, index) => {
      const lessonProgress = progressByLesson.get(material.id);
      const hasIncompleteRequiredPredecessor =
        role === 'student' &&
        course.sequential &&
        materials
          .slice(0, index)
          .some(
            (previous) =>
              previous.isRequired && progressByLesson.get(previous.id)?.status !== 'completed',
          );
      return {
        ...material,
        progress: lessonProgress
          ? {
              ...lessonProgress,
              history: historyByProgress.get(lessonProgress.id) ?? [],
            }
          : null,
        isLocked: hasIncompleteRequiredPredecessor,
      };
    });

    const topics = topicRows.map((topic) => ({
      ...topic,
      documents: courseProgress.filter((lesson) => lesson.topicId === topic.id),
    }));

    return { ...course, role, lessons: courseProgress, topics };
  }

  async hasCourseAccess(userId: string, courseId: string) {
    const course = await this.db.query.courses.findFirst({
      where: eq(schema.courses.id, courseId),
    });
    if (!course) return false;
    return Boolean(await this.getCourseRole(userId, course));
  }

  async canAccessMaterialFile(userId: string, fileId: string) {
    const [linkedCourses, topicAssets] = await Promise.all([
      this.db
        .select({ course: schema.courses })
        .from(schema.lessons)
        .innerJoin(schema.courses, eq(schema.lessons.courseId, schema.courses.id))
        .where(and(eq(schema.lessons.fileId, fileId), isNull(schema.lessons.archivedAt))),
      this.db
        .select({ course: schema.courses })
        .from(schema.files)
        .innerJoin(schema.courseTopics, eq(schema.files.courseTopicId, schema.courseTopics.id))
        .innerJoin(schema.courses, eq(schema.courseTopics.courseId, schema.courses.id))
        .where(and(eq(schema.files.id, fileId), isNull(schema.courseTopics.archivedAt))),
    ]);
    const roles = await Promise.all(
      [...linkedCourses, ...topicAssets].map(({ course }) => this.getCourseRole(userId, course)),
    );
    return roles.some(Boolean);
  }

  async assertTopicManager(userId: string, courseId: string, topicId: string) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    return this.findTopic(courseId, topicId);
  }

  async createCourse(userId: string, data: CreateCourseDto) {
    const title = this.normalizeTitle(data.title);
    if (data.branchId) await this.assertBranchTeacher(data.branchId, userId);
    return this.db.transaction(async (tx) => {
      const [course] = await tx
        .insert(schema.courses)
        .values({
          title,
          description: data.description?.trim() || null,
          creatorId: userId,
          branchId: data.branchId ?? null,
        })
        .returning();
      await tx.insert(schema.courseTopics).values({
        courseId: course.id,
        title: 'General',
        order: 0,
      });
      return course;
    });
  }

  async createTopic(userId: string, courseId: string, data: CreateCourseTopicDto) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    const [topic] = await this.db
      .insert(schema.courseTopics)
      .values({
        courseId,
        title: this.normalizeTitle(data.title),
        order: data.order ?? 0,
      })
      .returning();
    await this.touchCourse(courseId);
    return topic;
  }

  async updateTopic(userId: string, courseId: string, topicId: string, data: UpdateCourseTopicDto) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    await this.findTopic(courseId, topicId);
    if (!Object.keys(data).length) throw new BadRequestException('At least one field is required.');

    const [topic] = await this.db
      .update(schema.courseTopics)
      .set({
        ...(data.title === undefined ? {} : { title: this.normalizeTitle(data.title) }),
        ...(data.order === undefined ? {} : { order: data.order }),
        updatedAt: new Date(),
      })
      .where(eq(schema.courseTopics.id, topicId))
      .returning();
    await this.touchCourse(courseId);
    return topic;
  }

  async deleteTopic(userId: string, courseId: string, topicId: string) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    await this.findTopic(courseId, topicId);
    const archivedAt = new Date();

    await this.db.transaction(async (tx) => {
      await tx
        .update(schema.courseTopics)
        .set({ archivedAt, updatedAt: archivedAt })
        .where(
          and(eq(schema.courseTopics.courseId, courseId), eq(schema.courseTopics.id, topicId)),
        );
      await tx
        .update(schema.lessons)
        .set({ archivedAt, updatedAt: archivedAt })
        .where(and(eq(schema.lessons.topicId, topicId), isNull(schema.lessons.archivedAt)));
    });
    await this.touchCourse(courseId);
  }

  async updateCourse(userId: string, courseId: string, data: UpdateCourseDto) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    if (!Object.keys(data).length) throw new BadRequestException('At least one field is required.');

    const [updated] = await this.db
      .update(schema.courses)
      .set({
        ...(data.title === undefined ? {} : { title: this.normalizeTitle(data.title) }),
        ...(data.description === undefined ? {} : { description: data.description.trim() || null }),
        ...(data.isPublished === undefined ? {} : { isPublished: data.isPublished }),
        ...(data.sequential === undefined ? {} : { sequential: data.sequential }),
        updatedAt: new Date(),
      })
      .where(eq(schema.courses.id, courseId))
      .returning();
    return updated;
  }

  async deleteCourse(userId: string, courseId: string) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);

    await this.db.transaction(async (tx) => {
      const topics = await tx
        .select({ id: schema.courseTopics.id })
        .from(schema.courseTopics)
        .where(eq(schema.courseTopics.courseId, courseId));
      const topicIds = topics.map(({ id }) => id);
      if (topicIds.length) {
        await tx
          .update(schema.files)
          .set({ courseTopicId: null })
          .where(inArray(schema.files.courseTopicId, topicIds));
      }
      await tx.delete(schema.lessons).where(eq(schema.lessons.courseId, courseId));
      await tx.delete(schema.courses).where(eq(schema.courses.id, courseId));
    });
  }

  async createLesson(userId: string, courseId: string, data: CreateLessonDto) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    this.validateMaterial(data.materialType, data);
    const topicId = data.topicId ?? (await this.getDefaultTopicId(courseId));
    await this.findTopic(courseId, topicId);
    if (data.fileId) await this.assertFileOwner(data.fileId, userId);
    if (data.roomId) await this.assertRoomMatchesCourse(data.roomId, course.branchId);

    const [lesson] = await this.db
      .insert(schema.lessons)
      .values({
        courseId,
        topicId,
        title: this.normalizeTitle(data.title),
        description: data.description?.trim() || null,
        materialType: data.materialType,
        content: data.content ?? null,
        url: data.url ?? null,
        videoId: data.videoId ?? null,
        fileId: data.fileId ?? null,
        roomId: data.roomId ?? null,
        order: data.order ?? 0,
        isRequired: data.isRequired ?? true,
        requiresReview: data.requiresReview ?? true,
      })
      .returning();
    await this.touchCourse(courseId);
    return lesson;
  }

  async updateLesson(userId: string, courseId: string, lessonId: string, data: UpdateLessonDto) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    const lesson = await this.findLesson(courseId, lessonId);
    const materialType = data.materialType ?? lesson.materialType;
    this.validateMaterial(materialType, { ...lesson, ...data });
    if (data.topicId) await this.findTopic(courseId, data.topicId);
    if (data.fileId) await this.assertFileOwner(data.fileId, userId);
    if (data.roomId) await this.assertRoomMatchesCourse(data.roomId, course.branchId);
    if (!Object.keys(data).length) throw new BadRequestException('At least one field is required.');

    const [updated] = await this.db
      .update(schema.lessons)
      .set({
        ...(data.title === undefined ? {} : { title: this.normalizeTitle(data.title) }),
        ...(data.topicId === undefined ? {} : { topicId: data.topicId }),
        ...(data.description === undefined ? {} : { description: data.description.trim() || null }),
        ...(data.materialType === undefined ? {} : { materialType: data.materialType }),
        ...(data.content === undefined ? {} : { content: data.content }),
        ...(data.url === undefined ? {} : { url: data.url }),
        ...(data.videoId === undefined ? {} : { videoId: data.videoId }),
        ...(data.fileId === undefined ? {} : { fileId: data.fileId }),
        ...(data.roomId === undefined ? {} : { roomId: data.roomId }),
        ...(data.order === undefined ? {} : { order: data.order }),
        ...(data.isRequired === undefined ? {} : { isRequired: data.isRequired }),
        ...(data.requiresReview === undefined ? {} : { requiresReview: data.requiresReview }),
        updatedAt: new Date(),
      })
      .where(eq(schema.lessons.id, lessonId))
      .returning();
    await this.touchCourse(courseId);
    return updated;
  }

  async archiveLesson(userId: string, courseId: string, lessonId: string) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    await this.findLesson(courseId, lessonId);
    await this.db
      .update(schema.lessons)
      .set({ archivedAt: new Date(), updatedAt: new Date() })
      .where(eq(schema.lessons.id, lessonId));
    await this.touchCourse(courseId);
  }

  async assignCourseToUser(userId: string, courseId: string, targetUserId: string) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    const targetUser = await this.db.query.users.findFirst({
      where: eq(schema.users.id, targetUserId),
    });
    if (!targetUser) throw new NotFoundException('Learner not found');
    if (course.branchId) {
      const targetRole = await this.getBranchRole(course.branchId, targetUserId);
      if (targetRole !== 'student') {
        throw new BadRequestException('Choose an active learner in this branch.');
      }
    }
    await this.db
      .insert(schema.courseAssignments)
      .values({ courseId, userId: targetUserId, assignedBy: userId })
      .onConflictDoNothing();
    return { assigned: true };
  }

  async updateOwnProgress(
    userId: string,
    courseId: string,
    lessonId: string,
    data: UpdateOwnProgressDto,
  ) {
    const course = await this.findCourse(courseId);
    const role = await this.assertCourseAccess(userId, course);
    const lesson = await this.findLesson(courseId, lessonId);
    if (role !== 'owner' && role !== 'admin' && role !== 'teacher') {
      await this.assertPreviousRequiredLessonsCompleted(userId, course, lesson);
      if (data.status === 'review' && !lesson.requiresReview) {
        throw new BadRequestException('This material does not require teacher review.');
      }
      if (data.status === 'completed' && lesson.requiresReview) {
        throw new ForbiddenException('A teacher must review this material before completing it.');
      }
    }

    return this.db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(schema.lessonProgress)
        .where(
          and(
            eq(schema.lessonProgress.userId, userId),
            eq(schema.lessonProgress.lessonId, lessonId),
          ),
        )
        .limit(1);
      const completedAt = data.status === 'completed' ? new Date() : null;
      const [progress] = existing
        ? await tx
            .update(schema.lessonProgress)
            .set({
              status: data.status,
              completed: data.status === 'completed',
              completedAt,
              ...(data.lastPosition === undefined ? {} : { lastPosition: data.lastPosition }),
              updatedAt: new Date(),
            })
            .where(eq(schema.lessonProgress.id, existing.id))
            .returning()
        : await tx
            .insert(schema.lessonProgress)
            .values({
              userId,
              lessonId,
              status: data.status,
              completed: data.status === 'completed',
              completedAt,
              lastPosition: data.lastPosition ?? 0,
            })
            .returning();
      if (existing?.status !== data.status) {
        await tx.insert(schema.lessonProgressHistory).values({
          progressId: progress.id,
          changedBy: userId,
          previousStatus: existing?.status ?? null,
          status: data.status,
        });
      }
      return progress;
    });
  }

  async listCourseProgress(userId: string, courseId: string) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    const [lessons, assignments, branchLearners] = await Promise.all([
      this.db
        .select({ id: schema.lessons.id, title: schema.lessons.title, order: schema.lessons.order })
        .from(schema.lessons)
        .where(and(eq(schema.lessons.courseId, courseId), isNull(schema.lessons.archivedAt)))
        .orderBy(asc(schema.lessons.order), asc(schema.lessons.createdAt)),
      this.db
        .select({ userId: schema.courseAssignments.userId })
        .from(schema.courseAssignments)
        .where(eq(schema.courseAssignments.courseId, courseId)),
      course.branchId && course.isPublished
        ? this.db
            .select({ userId: schema.organizationMemberships.userId })
            .from(schema.organizationMemberships)
            .where(
              and(
                eq(schema.organizationMemberships.branchId, course.branchId),
                eq(schema.organizationMemberships.status, 'active'),
                eq(schema.organizationMemberships.role, 'student'),
              ),
            )
        : Promise.resolve([]),
    ]);
    if (!lessons.length) return [];

    const learnerIds = [
      ...new Set([
        ...assignments.map(({ userId: assignedUserId }) => assignedUserId),
        ...branchLearners.map(({ userId: branchLearnerId }) => branchLearnerId),
      ]),
    ];
    if (!learnerIds.length) return [];

    const [learners, progress] = await Promise.all([
      this.db
        .select({
          userId: schema.users.id,
          email: schema.users.email,
          displayName: schema.profiles.displayName,
        })
        .from(schema.users)
        .leftJoin(schema.profiles, eq(schema.profiles.userId, schema.users.id))
        .where(inArray(schema.users.id, learnerIds)),
      this.db
        .select({
          id: schema.lessonProgress.id,
          userId: schema.lessonProgress.userId,
          lessonId: schema.lessonProgress.lessonId,
          status: schema.lessonProgress.status,
          feedback: schema.lessonProgress.feedback,
          reviewedAt: schema.lessonProgress.reviewedAt,
          updatedAt: schema.lessonProgress.updatedAt,
        })
        .from(schema.lessonProgress)
        .where(
          and(
            inArray(schema.lessonProgress.userId, learnerIds),
            inArray(
              schema.lessonProgress.lessonId,
              lessons.map(({ id }) => id),
            ),
          ),
        ),
    ]);
    const progressByLearnerLesson = new Map(
      progress.map((entry) => [`${entry.userId}:${entry.lessonId}`, entry]),
    );
    const entries = learners.flatMap((learner) =>
      lessons.map((lesson) => {
        const entry = progressByLearnerLesson.get(`${learner.userId}:${lesson.id}`);
        return {
          id: entry?.id ?? null,
          userId: learner.userId,
          lessonId: lesson.id,
          status: entry?.status ?? 'not_started',
          feedback: entry?.feedback ?? null,
          reviewedAt: entry?.reviewedAt ?? null,
          updatedAt: entry?.updatedAt ?? null,
          learnerEmail: learner.email,
          learnerName: learner.displayName,
          lessonTitle: lesson.title,
        };
      }),
    );
    const historyRows = await this.getProgressHistory(
      entries.flatMap(({ id }) => (id ? [id] : [])),
    );
    const historyByProgress = new Map<string, typeof historyRows>();
    historyRows.forEach((entry) => {
      const current = historyByProgress.get(entry.progressId) ?? [];
      current.push(entry);
      historyByProgress.set(entry.progressId, current);
    });
    return entries.map((entry) => ({
      ...entry,
      history: entry.id ? (historyByProgress.get(entry.id) ?? []) : [],
    }));
  }

  async reviewProgress(
    userId: string,
    courseId: string,
    progressId: string,
    data: ReviewProgressDto,
  ) {
    const course = await this.findCourse(courseId);
    await this.assertCourseManager(userId, course);
    return this.db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ progress: schema.lessonProgress })
        .from(schema.lessonProgress)
        .innerJoin(schema.lessons, eq(schema.lessonProgress.lessonId, schema.lessons.id))
        .where(and(eq(schema.lessonProgress.id, progressId), eq(schema.lessons.courseId, courseId)))
        .limit(1);
      if (!existing) throw new NotFoundException('Learning progress not found');

      const [updated] = await tx
        .update(schema.lessonProgress)
        .set({
          status: data.status,
          feedback: data.feedback?.trim() || null,
          reviewedBy: userId,
          reviewedAt: new Date(),
          completed: data.status === 'completed',
          completedAt: data.status === 'completed' ? new Date() : null,
          updatedAt: new Date(),
        })
        .where(eq(schema.lessonProgress.id, progressId))
        .returning();
      await tx.insert(schema.lessonProgressHistory).values({
        progressId,
        changedBy: userId,
        previousStatus: existing.progress.status,
        status: data.status,
        feedback: data.feedback?.trim() || null,
      });
      return updated;
    });
  }

  private async findCourse(courseId: string) {
    const course = await this.db.query.courses.findFirst({
      where: eq(schema.courses.id, courseId),
    });
    if (!course) throw new NotFoundException('Learning material not found');
    return course;
  }

  private async findLesson(courseId: string, lessonId: string) {
    const lesson = await this.db.query.lessons.findFirst({
      where: and(
        eq(schema.lessons.id, lessonId),
        eq(schema.lessons.courseId, courseId),
        isNull(schema.lessons.archivedAt),
      ),
    });
    if (!lesson) throw new NotFoundException('Learning material item not found');
    return lesson;
  }

  private async findTopic(courseId: string, topicId: string) {
    const topic = await this.db.query.courseTopics.findFirst({
      where: and(
        eq(schema.courseTopics.id, topicId),
        eq(schema.courseTopics.courseId, courseId),
        isNull(schema.courseTopics.archivedAt),
      ),
    });
    if (!topic) throw new NotFoundException('Course topic not found');
    return topic;
  }

  private async getDefaultTopicId(courseId: string) {
    const topic = await this.db.query.courseTopics.findFirst({
      where: and(
        eq(schema.courseTopics.courseId, courseId),
        isNull(schema.courseTopics.archivedAt),
      ),
      orderBy: (topics, { asc }) => [asc(topics.order), asc(topics.createdAt)],
    });
    if (!topic) throw new NotFoundException('Create a course topic before adding documents.');
    return topic.id;
  }

  private async getCourseRole(userId: string, course: typeof schema.courses.$inferSelect) {
    if (!course.branchId) {
      if (course.creatorId === userId) return 'owner' as const;
      return (await this.hasAssignment(course.id, userId)) ? ('student' as const) : undefined;
    }

    const role = await this.getBranchRole(course.branchId, userId);
    if (role === 'admin' || role === 'teacher') return role;
    if (
      role === 'student' &&
      (course.isPublished || (await this.hasAssignment(course.id, userId)))
    ) {
      return 'student' as const;
    }
    return undefined;
  }

  private async assertCourseAccess(userId: string, course: typeof schema.courses.$inferSelect) {
    const role = await this.getCourseRole(userId, course);
    if (!role) throw new ForbiddenException('You do not have access to this learning material.');
    return role;
  }

  private async assertCourseManager(userId: string, course: typeof schema.courses.$inferSelect) {
    const role = await this.assertCourseAccess(userId, course);
    if (role !== 'owner' && role !== 'admin' && role !== 'teacher') {
      throw new ForbiddenException(
        'Only the course owner, company administrator, or teacher can manage it.',
      );
    }
  }

  private async assertBranchTeacher(branchId: string, userId: string) {
    const role = await this.getBranchRole(branchId, userId);
    if (role !== 'admin' && role !== 'teacher') {
      throw new ForbiddenException(
        'Only company administrators and branch teachers can create materials.',
      );
    }
  }

  private async getBranchRole(branchId: string, userId: string) {
    const [branch] = await this.db
      .select({ organizationId: schema.organizationBranches.organizationId })
      .from(schema.organizationBranches)
      .where(eq(schema.organizationBranches.id, branchId))
      .limit(1);
    if (!branch) return undefined;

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
    if (administrator) return 'admin' as const;

    const [membership] = await this.db
      .select({ role: schema.organizationMemberships.role })
      .from(schema.organizationMemberships)
      .where(
        and(
          eq(schema.organizationMemberships.branchId, branchId),
          eq(schema.organizationMemberships.userId, userId),
          eq(schema.organizationMemberships.status, 'active'),
        ),
      )
      .limit(1);
    return membership?.role;
  }

  private async hasAssignment(courseId: string, userId: string) {
    const [assignment] = await this.db
      .select({ id: schema.courseAssignments.id })
      .from(schema.courseAssignments)
      .where(
        and(
          eq(schema.courseAssignments.courseId, courseId),
          eq(schema.courseAssignments.userId, userId),
        ),
      )
      .limit(1);
    return Boolean(assignment);
  }

  private async assertFileOwner(fileId: string, userId: string) {
    const [file] = await this.db
      .select({ id: schema.files.id })
      .from(schema.files)
      .where(and(eq(schema.files.id, fileId), eq(schema.files.uploadedBy, userId)))
      .limit(1);
    if (!file) throw new ForbiddenException('Only files in your library can be attached.');
  }

  private async assertRoomMatchesCourse(roomId: string, branchId: string | null) {
    const room = await this.db.query.rooms.findFirst({
      where: eq(schema.rooms.id, roomId),
    });
    if (!room || room.branchId !== branchId) {
      throw new BadRequestException('The room must belong to the same learning space.');
    }
  }

  private validateMaterial(
    materialType: string,
    content: {
      content?: string | null;
      url?: string | null;
      fileId?: string | null;
      roomId?: string | null;
      videoId?: string | null;
    },
  ) {
    if (materialType === 'text' && !content.content?.trim()) {
      throw new BadRequestException('Text materials need content.');
    }
    if (materialType === 'video' && !content.url?.trim() && !content.videoId) {
      throw new BadRequestException('Video materials need a video link.');
    }
    if (materialType === 'link' && !this.isHttpUrl(content.url)) {
      throw new BadRequestException('Links must use a valid http or https address.');
    }
    if (materialType === 'file' && !content.fileId) {
      throw new BadRequestException('Choose a file from your library.');
    }
    if (materialType === 'room' && !content.roomId) {
      throw new BadRequestException('Choose a room in the same learning space.');
    }
    if (content.url && !this.isHttpUrl(content.url)) {
      throw new BadRequestException('Links must use a valid http or https address.');
    }
  }

  private isHttpUrl(value: string | null | undefined) {
    if (!value) return false;
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  private async assertPreviousRequiredLessonsCompleted(
    userId: string,
    course: typeof schema.courses.$inferSelect,
    lesson: typeof schema.lessons.$inferSelect,
  ) {
    if (!course.sequential) return;
    const allLessons = await this.db
      .select({ id: schema.lessons.id, isRequired: schema.lessons.isRequired })
      .from(schema.lessons)
      .where(and(eq(schema.lessons.courseId, course.id), isNull(schema.lessons.archivedAt)))
      .orderBy(asc(schema.lessons.order), asc(schema.lessons.createdAt));
    const lessonPosition = allLessons.findIndex(({ id }) => id === lesson.id);
    if (lessonPosition < 0) return;
    const priorIds = allLessons
      .slice(0, lessonPosition)
      .filter(({ isRequired }) => isRequired)
      .map(({ id }) => id);
    if (!priorIds.length) return;
    const completed = await this.db
      .select({ lessonId: schema.lessonProgress.lessonId })
      .from(schema.lessonProgress)
      .where(
        and(
          eq(schema.lessonProgress.userId, userId),
          eq(schema.lessonProgress.status, 'completed'),
          inArray(schema.lessonProgress.lessonId, priorIds),
        ),
      );
    if (completed.length !== priorIds.length) {
      throw new ForbiddenException('Complete the previous required material first.');
    }
  }

  private async touchCourse(courseId: string) {
    await this.db
      .update(schema.courses)
      .set({ updatedAt: new Date() })
      .where(eq(schema.courses.id, courseId));
  }

  private async getProgressHistory(progressIds: string[]) {
    if (!progressIds.length) return [];
    return this.db
      .select({
        id: schema.lessonProgressHistory.id,
        progressId: schema.lessonProgressHistory.progressId,
        changedBy: schema.lessonProgressHistory.changedBy,
        changedByName: schema.profiles.displayName,
        previousStatus: schema.lessonProgressHistory.previousStatus,
        status: schema.lessonProgressHistory.status,
        feedback: schema.lessonProgressHistory.feedback,
        createdAt: schema.lessonProgressHistory.createdAt,
      })
      .from(schema.lessonProgressHistory)
      .leftJoin(schema.profiles, eq(schema.profiles.userId, schema.lessonProgressHistory.changedBy))
      .where(inArray(schema.lessonProgressHistory.progressId, progressIds))
      .orderBy(asc(schema.lessonProgressHistory.createdAt));
  }

  private normalizeTitle(value: string) {
    const title = value.trim();
    if (!title) throw new BadRequestException('A title is required.');
    return title;
  }
}
