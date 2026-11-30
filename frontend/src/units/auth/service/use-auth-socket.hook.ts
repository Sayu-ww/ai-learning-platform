import { useEffect } from 'react';
import { useAuthStore } from './store/auth.store';
import { socketService } from '@shared/service/socket';

export function useAuthSocket() {
  const accessToken = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (!accessToken) {
      socketService.disconnect();
      return;
    }

    socketService.connect(accessToken);
    return () => socketService.disconnect();
  }, [accessToken]);
}
