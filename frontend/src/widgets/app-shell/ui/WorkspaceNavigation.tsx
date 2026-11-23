import { BookOpen, DoorOpen, FileText, FolderKanban, LayoutDashboard } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { cn } from '@shared/lib';

const navigation = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/rooms', label: 'Study rooms', icon: DoorOpen },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/files', label: 'My Files', icon: FileText },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
];

interface NavigationLinksProps {
  onNavigate?: () => void;
}

export function NavigationLinks({ onNavigate }: NavigationLinksProps) {
  return (
    <nav className="grid gap-1">
      {navigation.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
              isActive
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )
          }
        >
          <Icon className="size-4 shrink-0" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export function Brand() {
  return (
    <Link to="/dashboard" className="flex items-center gap-3" aria-label="Learning Platform home">
      <span className="bg-primary text-primary-foreground grid size-10 place-items-center rounded-2xl shadow-sm">
        <BookOpen className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold tracking-tight">LearnTogether</span>
        <span className="text-muted-foreground block text-xs">Study, in sync</span>
      </span>
    </Link>
  );
}
