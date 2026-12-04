import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { coursesApi } from '../api/courses.api';
import type {
  CreateCourseRequest,
  CreateCourseTopicRequest,
  CreateLessonRequest,
  ReviewProgressRequest,
  UpdateCourseRequest,
  UpdateLessonRequest,
  UpdateProgressRequest,
  UpdateCourseTopicRequest,
} from '../type/course.type';

export const courseQueryKeys = {
  list: ['courses'] as const,
  details: (courseId: string) => ['courses', courseId] as const,
  progress: (courseId: string) => ['courses', courseId, 'progress'] as const,
};

export function useCoursesQuery() {
  return useQuery({ queryKey: courseQueryKeys.list, queryFn: coursesApi.list });
}

export function useCourseQuery(courseId: string | undefined) {
  return useQuery({
    queryKey: courseQueryKeys.details(courseId ?? ''),
    queryFn: () => coursesApi.get(courseId ?? ''),
    enabled: Boolean(courseId),
  });
}

export function useCourseProgressQuery(courseId: string, enabled: boolean) {
  return useQuery({
    queryKey: courseQueryKeys.progress(courseId),
    queryFn: () => coursesApi.listProgress(courseId),
    enabled,
  });
}

export function useUploadTopicImageMutation(courseId: string) {
  return useMutation({
    mutationFn: ({ topicId, file }: { topicId: string; file: File }) =>
      coursesApi.uploadTopicImage(courseId, topicId, file),
  });
}

export function useCourseActions(courseId?: string) {
  const client = useQueryClient();
  const invalidate = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: courseQueryKeys.list }),
      ...(courseId
        ? [
            client.invalidateQueries({ queryKey: courseQueryKeys.details(courseId) }),
            client.invalidateQueries({ queryKey: courseQueryKeys.progress(courseId) }),
          ]
        : []),
    ]);
  };
  const create = useMutation({
    mutationFn: (input: CreateCourseRequest) => coursesApi.create(input),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: (input: UpdateCourseRequest) => coursesApi.update(courseId ?? '', input),
    onSuccess: invalidate,
  });
  const deleteCourse = useMutation({
    mutationFn: () => coursesApi.delete(courseId ?? ''),
    onSuccess: invalidate,
  });
  const createTopic = useMutation({
    mutationFn: (input: CreateCourseTopicRequest) => coursesApi.createTopic(courseId ?? '', input),
    onSuccess: invalidate,
  });
  const updateTopic = useMutation({
    mutationFn: ({ topicId, input }: { topicId: string; input: UpdateCourseTopicRequest }) =>
      coursesApi.updateTopic(courseId ?? '', topicId, input),
    onSuccess: invalidate,
  });
  const deleteTopic = useMutation({
    mutationFn: (topicId: string) => coursesApi.deleteTopic(courseId ?? '', topicId),
    onSuccess: invalidate,
  });
  const createLesson = useMutation({
    mutationFn: (input: CreateLessonRequest) => coursesApi.createLesson(courseId ?? '', input),
    onSuccess: invalidate,
  });
  const updateLesson = useMutation({
    mutationFn: ({ lessonId, input }: { lessonId: string; input: UpdateLessonRequest }) =>
      coursesApi.updateLesson(courseId ?? '', lessonId, input),
    onSuccess: invalidate,
  });
  const archiveLesson = useMutation({
    mutationFn: (lessonId: string) => coursesApi.archiveLesson(courseId ?? '', lessonId),
    onSuccess: invalidate,
  });
  const assign = useMutation({
    mutationFn: (userId: string) => coursesApi.assign(courseId ?? '', userId),
    onSuccess: invalidate,
  });
  const updateProgress = useMutation({
    mutationFn: ({ lessonId, input }: { lessonId: string; input: UpdateProgressRequest }) =>
      coursesApi.updateProgress(courseId ?? '', lessonId, input),
    onSuccess: invalidate,
  });
  const reviewProgress = useMutation({
    mutationFn: ({ progressId, input }: { progressId: string; input: ReviewProgressRequest }) =>
      coursesApi.reviewProgress(courseId ?? '', progressId, input),
    onSuccess: invalidate,
  });

  return {
    create,
    update,
    deleteCourse,
    createTopic,
    updateTopic,
    deleteTopic,
    createLesson,
    updateLesson,
    archiveLesson,
    assign,
    updateProgress,
    reviewProgress,
  };
}
