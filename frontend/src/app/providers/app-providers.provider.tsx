import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@shared/service/theme';
import { showToast } from '@shared/service/notifications/toast.service';
import { ToastViewport } from '@shared/ui';
import { useAuthSocket } from '@units/auth';

const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: () => showToast('notifications.actionFailed', 'error'),
  }),
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: true,
      refetchInterval: 10_000,
      refetchIntervalInBackground: false,
      retry: 1,
      staleTime: 5_000,
    },
  },
});

interface Props {
  children: ReactNode;
}

export function AppProviders({ children }: Props) {
  useAuthSocket();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        {children}
        <ToastViewport />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
