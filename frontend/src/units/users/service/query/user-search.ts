import { useQuery } from '@tanstack/react-query';
import { usersApi } from '../../api/users.api';

export function useUserSearchQuery(search: string, enabled: boolean) {
  const query = search.trim();

  return useQuery({
    queryKey: ['users', 'search', query],
    queryFn: () => usersApi.search(query),
    enabled: enabled && query.length >= 3,
  });
}
