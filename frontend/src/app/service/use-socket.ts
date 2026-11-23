import { useEffect } from 'react';
import { useAuthStore } from '@units/auth';
import { socketService } from '@shared/service/socket';

export function useSocket() {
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
