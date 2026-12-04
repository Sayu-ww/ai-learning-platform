export type CourseRole = 'owner' | 'admin' | 'teacher' | 'student';
export type MaterialType = 'text' | 'video' | 'file' | 'link' | 'room';
export type ProgressStatus =
  'not_started' | 'in_progress' | 'review' | 'completed' | 'needs_repeat';

export interface Course {
  id: string;
  title: string;
  description: string | null;
  creatorId: string;
  branchId: string | null;
  isPublished: boolean;
  sequential: boolean;
  isAiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProgressHistoryEntry {
  id: string;
  progressId: string;
  changedBy: string;
  changedByName: string | null;
  previousStatus: ProgressStatus | null;
  status: ProgressStatus;
  feedback: string | null;
  createdAt: string;
}

export interface LessonProgress {
  id: string;
  userId: string;
  lessonId: string;
  completed: boolean;
  status: ProgressStatus;
  lastPosition: number | null;
  feedback: string | null;
  completedAt: string | null;
  reviewedAt: string | null;
  updatedAt: string;
  history: ProgressHistoryEntry[];
}

export interface Lesson {
  id: string;
  courseId: string;
  topicId: string;
  title: string;
  description: string | null;
  order: number;
  materialType: MaterialType;
  content: string | null;
  url: string | null;
  videoId: string | null;
  fileId: string | null;
  fileName: string | null;
  roomId: string | null;
  isRequired: boolean;
  requiresReview: boolean;
  progress: LessonProgress | null;
  isLocked: boolean;
}

export interface CourseTopic {
  id: string;
  courseId: string;
  title: string;
  order: number;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  documents: Lesson[];
}

export interface CourseTopicImage {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
}

export interface CourseDetails extends Course {
  role: CourseRole;
  lessons: Lesson[];
  topics: CourseTopic[];
}

export interface CourseProgressEntry {
  id: string | null;
  userId: string;
  lessonId: string;
  status: ProgressStatus;
  feedback: string | null;
  reviewedAt: string | null;
  updatedAt: string | null;
  learnerEmail: string;
  learnerName: string | null;
  lessonTitle: string;
  history: ProgressHistoryEntry[];
}

export interface CreateCourseRequest {
  title: string;
  description?: string;
  branchId?: string;
}

export interface UpdateCourseRequest {
  title?: string;
  description?: string;
  isPublished?: boolean;
  sequential?: boolean;
}

export interface CreateLessonRequest {
  title: string;
  topicId?: string;
  description?: string;
  materialType: MaterialType;
  content?: string;
  url?: string;
  videoId?: string;
  fileId?: string;
  roomId?: string;
  order?: number;
  isRequired?: boolean;
  requiresReview?: boolean;
}

export interface CreateCourseTopicRequest {
  title: string;
  order?: number;
}

export interface UpdateCourseTopicRequest {
  title?: string;
  order?: number;
}

export type UpdateLessonRequest = Partial<CreateLessonRequest>;

export interface UpdateProgressRequest {
  status: 'in_progress' | 'review' | 'completed';
  lastPosition?: number;
}

export interface ReviewProgressRequest {
  status: ProgressStatus;
  feedback?: string;
}
