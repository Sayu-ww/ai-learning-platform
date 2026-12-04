import { describe, expect, it, vi } from 'vitest';
import type { Database } from '@database/database.module';
import { CoursesService } from './courses.service';

describe('CoursesService topics', () => {
  const topicCourse = {
    id: 'course-id',
    creatorId: 'teacher-id',
    branchId: null,
    isPublished: true,
  };

  function topicAssetDatabase(courseRows: { course: typeof topicCourse }[]) {
    const makeQuery = (result: unknown[]) => {
      const query = {
        from: vi.fn(),
        innerJoin: vi.fn(),
        where: vi.fn(),
      };
      query.from.mockReturnValue(query);
      query.innerJoin.mockReturnValue(query);
      query.where.mockResolvedValue(result);
      return query;
    };
    const assignmentQuery = {
      from: vi.fn(),
      where: vi.fn(),
      limit: vi.fn(),
    };
    assignmentQuery.from.mockReturnValue(assignmentQuery);
    assignmentQuery.where.mockReturnValue(assignmentQuery);
    assignmentQuery.limit.mockResolvedValue([]);
    return {
      select: vi
        .fn()
        .mockReturnValueOnce(makeQuery([]))
        .mockReturnValueOnce(makeQuery(courseRows))
        .mockReturnValue(assignmentQuery),
    } as unknown as Database;
  }

  it('creates a default topic for a new course', async () => {
    const course = {
      id: 'course-id',
      title: 'Math',
      description: null,
      creatorId: 'teacher-id',
      branchId: null,
    };
    const values = vi
      .fn()
      .mockImplementationOnce(() => ({
        returning: vi.fn().mockResolvedValue([course]),
      }))
      .mockResolvedValueOnce([]);
    const insert = vi.fn(() => ({ values }));
    const transaction = vi.fn((callback) => callback({ insert }));
    const service = new CoursesService({ transaction } as unknown as Database);

    await expect(service.createCourse('teacher-id', { title: ' Math ' })).resolves.toEqual(course);

    expect(values).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ courseId: 'course-id', title: 'General', order: 0 }),
    );
  });

  it('grants Markdown asset access only through the attached course', async () => {
    const teacherService = new CoursesService(topicAssetDatabase([{ course: topicCourse }]));
    const outsiderService = new CoursesService(topicAssetDatabase([{ course: topicCourse }]));

    await expect(teacherService.canAccessMaterialFile('teacher-id', 'image-id')).resolves.toBe(
      true,
    );
    await expect(outsiderService.canAccessMaterialFile('outsider-id', 'image-id')).resolves.toBe(
      false,
    );
  });

  it('archives a topic and its active materials', async () => {
    const topic = { id: 'topic-id', courseId: 'course-id' };
    const topicUpdate = { set: vi.fn(), where: vi.fn() };
    const materialUpdate = { set: vi.fn(), where: vi.fn() };
    const updates = [topicUpdate, materialUpdate];
    updates.forEach((query) => {
      query.set.mockReturnValue(query);
      query.where.mockResolvedValue([]);
    });
    const transaction = {
      update: vi.fn().mockImplementation(() => updates.shift()),
    };
    const touchQuery = { set: vi.fn(), where: vi.fn() };
    touchQuery.set.mockReturnValue(touchQuery);
    touchQuery.where.mockResolvedValue([]);
    const database = {
      query: {
        courses: { findFirst: vi.fn().mockResolvedValue(topicCourse) },
        courseTopics: { findFirst: vi.fn().mockResolvedValue(topic) },
      },
      transaction: vi.fn((callback) => callback(transaction)),
      update: vi.fn(() => touchQuery),
    } as unknown as Database;
    const service = new CoursesService(database);

    await service.deleteTopic('teacher-id', 'course-id', 'topic-id');

    expect(transaction.update).toHaveBeenCalledTimes(2);
    expect(topicUpdate.set).toHaveBeenCalledWith({
      archivedAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
    expect(materialUpdate.set).toHaveBeenCalledWith({
      archivedAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
    expect(touchQuery.set).toHaveBeenCalledWith({ updatedAt: expect.any(Date) });
  });

  it('detaches topic images before deleting a course', async () => {
    const topicQuery = { from: vi.fn(), where: vi.fn() };
    topicQuery.from.mockReturnValue(topicQuery);
    topicQuery.where.mockResolvedValue([{ id: 'topic-id' }]);
    const fileUpdate = { set: vi.fn(), where: vi.fn() };
    fileUpdate.set.mockReturnValue(fileUpdate);
    fileUpdate.where.mockResolvedValue([]);
    const courseDelete = { where: vi.fn().mockResolvedValue([]) };
    const transaction = {
      select: vi.fn(() => topicQuery),
      update: vi.fn(() => fileUpdate),
      delete: vi.fn(() => courseDelete),
    };
    const database = {
      query: { courses: { findFirst: vi.fn().mockResolvedValue(topicCourse) } },
      transaction: vi.fn((callback) => callback(transaction)),
    } as unknown as Database;
    const service = new CoursesService(database);

    await service.deleteCourse('teacher-id', 'course-id');

    expect(fileUpdate.set).toHaveBeenCalledWith({ courseTopicId: null });
    expect(courseDelete.where).toHaveBeenCalledTimes(2);
  });
});
