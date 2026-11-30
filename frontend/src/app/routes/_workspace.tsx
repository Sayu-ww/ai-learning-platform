import { Navigate } from 'react-router';
import { useAuthStore } from '@units/auth';
import { AppShell } from '@widgets/app-shell';

export default function WorkspaceLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return isAuthenticated ? <AppShell /> : <Navigate to="/login" replace />;
}
