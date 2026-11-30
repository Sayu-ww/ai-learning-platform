import { Navigate } from 'react-router';
import { useAuthStore } from '@units/auth';
import { NotFound } from '@widgets/not-found';

export default function NotFoundRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return <NotFound />;
}
