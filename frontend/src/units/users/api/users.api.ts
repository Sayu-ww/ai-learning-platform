import { apiClient } from '@shared/api';

export interface UserSearchResult {
  id: string;
  email: string;
  profile: {
    displayName: string;
    avatarUrl?: string | null;
  } | null;
}

export const usersApi = {
  search: async (query: string): Promise<UserSearchResult[]> => {
    const response = await apiClient.get('/users/search', { params: { q: query } });
    return response.data;
  },
};
