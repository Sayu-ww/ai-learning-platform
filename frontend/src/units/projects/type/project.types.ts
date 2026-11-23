import type { ProjectFile } from '@units/files';

export type ProjectItemType = 'file' | 'note' | 'room_message' | 'ai_response' | 'course' | 'video';

export interface Project {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  projectId: string;
  type: ProjectItemType;
  title: string | null;
  content: string | null;
  fileId: string | null;
  messageId: string | null;
  courseId: string | null;
  lessonId: string | null;
  roomId: string | null;
  videoUrl: string | null;
  createdAt: string;
  file: ProjectFile | null;
  message: {
    id: string;
    content: string;
    attachments: Array<ProjectFile | null>;
  } | null;
  course: { id: string; title: string } | null;
  lesson: { id: string; title: string } | null;
  room: { id: string; name: string } | null;
}

export interface ProjectDetails extends Project {
  items: ProjectItem[];
}

export interface CreateProjectInput {
  name: string;
  description?: string;
}

export interface AddProjectItemInput {
  type: ProjectItemType;
  title?: string;
  content?: string;
  fileId?: string;
  messageId?: string;
  courseId?: string;
  lessonId?: string;
  roomId?: string;
  videoUrl?: string;
}

export interface CourseReference {
  id: string;
  title: string;
  lessons: Array<{ id: string; title: string }>;
}
