import { apiClient } from '@shared/api';
import type {
  AddProjectItemInput,
  CourseReference,
  CreateProjectInput,
  Project,
  ProjectDetails,
} from '../type/project.types';

export const projectsApi = {
  list: async (): Promise<Project[]> => (await apiClient.get('/projects')).data,
  get: async (projectId: string): Promise<ProjectDetails> =>
    (await apiClient.get(`/projects/${projectId}`)).data,
  create: async (input: CreateProjectInput): Promise<Project> =>
    (await apiClient.post('/projects', input)).data,
  addItem: async (projectId: string, input: AddProjectItemInput) =>
    (await apiClient.post(`/projects/${projectId}/items`, input)).data,
  deleteItem: async ({ projectId, itemId }: { projectId: string; itemId: string }) =>
    apiClient.delete(`/projects/${projectId}/items/${itemId}`),
  delete: async (projectId: string) => apiClient.delete(`/projects/${projectId}`),
  listCourses: async (): Promise<CourseReference[]> =>
    (await apiClient.get('/projects/resources/courses')).data,
};
