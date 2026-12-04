import { apiClient } from '@shared/api';
import type {
  Course,
  CourseDetails,
  CourseProgressEntry,
  CourseTopic,
  CourseTopicImage,
  CreateCourseTopicRequest,
  CreateCourseRequest,
  CreateLessonRequest,
  Lesson,
  ReviewProgressRequest,
  UpdateCourseRequest,
  UpdateLessonRequest,
  UpdateProgressRequest,
  UpdateCourseTopicRequest,
} from '../type/course.type';

type CourseDetailsResponse = Omit<CourseDetails, 'lessons' | 'topics'> & {
  lessons?: CourseDetails['lessons'] | null;
  topics?: CourseDetails['topics'] | null;
};

export const coursesApi = {
  list: async (): Promise<Course[]> => (await apiClient.get<Course[]>('/courses')).data,
  get: async (courseId: string): Promise<CourseDetails> => {
    const { data } = await apiClient.get<CourseDetailsResponse>(`/courses/${courseId}`);
    return {
      ...data,
      lessons: Array.isArray(data.lessons) ? data.lessons : [],
      topics: Array.isArray(data.topics) ? data.topics : [],
    };
  },
  create: async (input: CreateCourseRequest): Promise<Course> =>
    (await apiClient.post<Course>('/courses', input)).data,
  delete: async (courseId: string): Promise<void> => {
    await apiClient.delete(`/courses/${courseId}`);
  },
  update: async (courseId: string, input: UpdateCourseRequest): Promise<Course> =>
    (await apiClient.patch<Course>(`/courses/${courseId}`, input)).data,
  createTopic: async (courseId: string, input: CreateCourseTopicRequest): Promise<CourseTopic> =>
    (await apiClient.post<CourseTopic>(`/courses/${courseId}/topics`, input)).data,
  updateTopic: async (
    courseId: string,
    topicId: string,
    input: UpdateCourseTopicRequest,
  ): Promise<CourseTopic> =>
    (await apiClient.patch<CourseTopic>(`/courses/${courseId}/topics/${topicId}`, input)).data,
  deleteTopic: async (courseId: string, topicId: string): Promise<void> => {
    await apiClient.delete(`/courses/${courseId}/topics/${topicId}`);
  },
  uploadTopicImage: async (
    courseId: string,
    topicId: string,
    file: File,
  ): Promise<CourseTopicImage> => {
    const data = new FormData();
    data.append('file', file);
    return (
      await apiClient.post<CourseTopicImage>(
        `/files/courses/${courseId}/topics/${topicId}/markdown-images`,
        data,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      )
    ).data;
  },
  createLesson: async (courseId: string, input: CreateLessonRequest): Promise<Lesson> =>
    (await apiClient.post<Lesson>(`/courses/${courseId}/lessons`, input)).data,
  updateLesson: async (
    courseId: string,
    lessonId: string,
    input: UpdateLessonRequest,
  ): Promise<Lesson> =>
    (await apiClient.patch<Lesson>(`/courses/${courseId}/lessons/${lessonId}`, input)).data,
  archiveLesson: async (courseId: string, lessonId: string): Promise<void> => {
    await apiClient.delete(`/courses/${courseId}/lessons/${lessonId}`);
  },
  assign: async (courseId: string, userId: string): Promise<void> => {
    await apiClient.post(`/courses/${courseId}/assignments`, { userId });
  },
  updateProgress: async (
    courseId: string,
    lessonId: string,
    input: UpdateProgressRequest,
  ): Promise<void> => {
    await apiClient.patch(`/courses/${courseId}/lessons/${lessonId}/progress`, input);
  },
  listProgress: async (courseId: string): Promise<CourseProgressEntry[]> =>
    (await apiClient.get<CourseProgressEntry[]>(`/courses/${courseId}/progress`)).data,
  reviewProgress: async (
    courseId: string,
    progressId: string,
    input: ReviewProgressRequest,
  ): Promise<void> => {
    await apiClient.patch(`/courses/${courseId}/progress/${progressId}/review`, input);
  },
};
