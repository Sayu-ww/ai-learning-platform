import { apiClient } from '@shared/api';
import type { StoredFile } from '../type/file.type';

export const filesApi = {
  listMine: async (): Promise<StoredFile[]> => {
    const response = await apiClient.get('/files/my');
    return response.data;
  },

  listOrganization: async (branchId: string): Promise<StoredFile[]> =>
    (await apiClient.get(`/files/organization/${branchId}`)).data,

  upload: async (file: File): Promise<StoredFile> => {
    const data = new FormData();
    data.append('file', file);
    const response = await apiClient.post('/files/upload', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  uploadOrganization: async (branchId: string, file: File): Promise<StoredFile> => {
    const data = new FormData();
    data.append('file', file);
    const response = await apiClient.post(`/files/organization/${branchId}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (fileId: string): Promise<void> => {
    await apiClient.delete(`/files/${fileId}`);
  },

  deleteOrganization: async (branchId: string, fileId: string): Promise<void> => {
    await apiClient.delete(`/files/organization/${branchId}/${fileId}`);
  },

  saveToLibrary: async (fileId: string): Promise<StoredFile> =>
    (await apiClient.post(`/files/${fileId}/save`)).data,

  download: async (fileId: string): Promise<Blob> => {
    const response = await apiClient.get(`/files/${fileId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
