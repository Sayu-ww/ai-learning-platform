import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { projectsApi } from '../api/projects.api';

export const projectsQueryKey = ['projects'] as const;
export const projectQueryKey = (projectId: string) => ['projects', projectId] as const;
export const projectCoursesQueryKey = ['projects', 'course-references'] as const;

export function useProjectsQuery() {
  return useQuery({ queryKey: projectsQueryKey, queryFn: projectsApi.list });
}

export function useProjectQuery(projectId: string | undefined) {
  return useQuery({
    queryKey: projectQueryKey(projectId ?? ''),
    queryFn: ({ queryKey }) => projectsApi.get(queryKey[1]),
    enabled: Boolean(projectId),
  });
}

export function useSaveToProjectMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      item,
    }: {
      projectId: string;
      item: Parameters<typeof projectsApi.addItem>[1];
    }) => projectsApi.addItem(projectId, item),
    onSuccess: (_item, { projectId }) => {
      void client.invalidateQueries({ queryKey: projectQueryKey(projectId) });
      void client.invalidateQueries({ queryKey: projectsQueryKey });
    },
  });
}

export function useProjectCoursesQuery() {
  return useQuery({ queryKey: projectCoursesQueryKey, queryFn: projectsApi.listCourses });
}

export function useCreateProjectMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: projectsApi.create,
    onSuccess: () => client.invalidateQueries({ queryKey: projectsQueryKey }),
  });
}

export function useAddProjectItemMutation(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof projectsApi.addItem>[1]) =>
      projectsApi.addItem(projectId, input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: projectQueryKey(projectId) });
      void client.invalidateQueries({ queryKey: projectsQueryKey });
    },
  });
}

export function useDeleteProjectItemMutation(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => projectsApi.deleteItem({ projectId, itemId }),
    onSuccess: () => client.invalidateQueries({ queryKey: projectQueryKey(projectId) }),
  });
}

export function useDeleteProjectMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: projectsApi.delete,
    onSuccess: (_result, projectId) => {
      void client.removeQueries({ queryKey: projectQueryKey(projectId) });
      void client.invalidateQueries({ queryKey: projectsQueryKey });
    },
  });
}
