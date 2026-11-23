import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { filesApi } from '../api/files.api';

export const filesQueryKey = ['files', 'mine'] as const;

export function useFilesQuery() {
  return useQuery({
    queryKey: filesQueryKey,
    queryFn: filesApi.listMine,
  });
}

export function useFileBlobQuery(fileId: string, enabled = true) {
  return useQuery({
    queryKey: ['files', 'blob', fileId],
    queryFn: () => filesApi.download(fileId),
    enabled: Boolean(fileId) && enabled,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUploadFileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: filesApi.upload,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: filesQueryKey }),
  });
}

export function useDeleteFileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: filesApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: filesQueryKey }),
  });
}

export function useSaveFileToLibraryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: filesApi.saveToLibrary,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: filesQueryKey }),
  });
}
