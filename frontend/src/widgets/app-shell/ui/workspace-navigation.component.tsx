import {
  BookOpen,
  Building2,
  DoorOpen,
  FolderKanban,
  LayoutDashboard,
  FileStack,
  Users,
} from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { cn } from '@shared/lib';
import { useActiveLearningSpace } from '@units/organizations';

const navigation = [
  { to: '/dashboard', key: 'navigation.overview', icon: LayoutDashboard },
  { to: '/rooms', key: 'navigation.rooms', icon: DoorOpen },
  { to: '/courses', key: 'navigation.courses', icon: BookOpen },
  { to: '/projects', key: 'navigation.projects', icon: FolderKanban },
  { to: '/organizations', key: 'navigation.organizations', icon: Building2 },
];

interface NavigationLinksProps {
  onNavigate?: () => void;
}

export function NavigationLinks({ onNavigate }: NavigationLinksProps) {
  const { activeSpace } = useActiveLearningSpace();
  const { t } = useTranslation();

  return (
    <nav className="grid gap-1">
      {navigation.map(({ to, key, icon: Icon }) => (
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
          {to === '/courses' && activeSpace?.type === 'organization'
            ? t('navigation.topics')
            : t(key)}
        </NavLink>
      ))}
      {activeSpace?.type === 'organization' && (
        <>
          <NavLink
            to="/participants"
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
            <Users className="size-4 shrink-0" />
            {t('navigation.participants')}
          </NavLink>
          <NavLink
            to="/org-files"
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
            <FileStack className="size-4 shrink-0" />
            {t('navigation.orgFiles')}
          </NavLink>
        </>
      )}
    </nav>
  );
}

export function Brand() {
  const { t } = useTranslation();

  return (
    <Link to="/dashboard" className="flex items-center gap-3" aria-label={t('navigation.home')}>
      <span className="bg-primary text-primary-foreground grid size-10 place-items-center rounded-2xl shadow-sm">
        <BookOpen className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold tracking-tight">LearnTogether</span>
        <span className="text-muted-foreground block text-xs">{t('navigation.tagline')}</span>
      </span>
    </Link>
  );
}
