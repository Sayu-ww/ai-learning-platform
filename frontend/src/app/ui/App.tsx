import { Routes, Route } from 'react-router-dom';
import { useAuthStore } from '@units/auth';
import { HomePage } from '@pages/home';
import { LoginPage } from '@pages/login';
import { RegisterPage } from '@pages/register';
import { DashboardPage } from '@pages/dashboard';
import { RoomPage } from '@pages/room-session';
import { RoomsListPage } from '@pages/rooms';
import { CoursesPage } from '@pages/courses';
import { ProfilePage } from '@pages/profile';
import { NotFoundPage } from '@pages/not-found';
import { FileLibraryPage } from '@pages/files';
import { ProjectsPage } from '@pages/projects';
import { AppShell } from '@widgets/app-shell';

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {isAuthenticated ? (
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/rooms" element={<RoomsListPage />} />
          <Route path="/rooms/:roomId" element={<RoomPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/files" element={<FileLibraryPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      ) : (
        <Route path="*" element={<LoginPage />} />
      )}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
