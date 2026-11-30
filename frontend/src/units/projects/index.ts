export { projectsApi } from './api/projects.api';
export { MessageContextMenu } from './ui/message-context-menu.component';
export { SaveToProjectDialog } from './ui/save-to-project-dialog.component';
export {
  projectCoursesQueryKey,
  projectQueryKey,
  projectsQueryKey,
  useAddProjectItemMutation,
  useCreateProjectMutation,
  useDeleteProjectItemMutation,
  useDeleteProjectMutation,
  useProjectCoursesQuery,
  useProjectQuery,
  useProjectsQuery,
  useSaveToProjectMutation,
} from './service/projects.query';
export type {
  AddProjectItemInput,
  CourseReference,
  CreateProjectInput,
  Project,
  ProjectDetails,
  ProjectItem,
  ProjectItemType,
} from './type/project.type';
