import { cn } from '@shared/lib';
import { AnimatedIcon } from '@shared/ui';
import { useActiveLearningSpace } from '@units/organizations';
import {
  BookOpen,
  Building2,
  DoorOpen,
  FileStack,
  FolderKanban,
  LayoutDashboard,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router';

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
              'workspace-nav-link flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
              isActive
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )
          }
        >
          <AnimatedIcon icon={Icon} motion={to === '/rooms' ? 'turn' : 'lift'} />
          {to === '/courses' && activeSpace?.type === 'organization'
            ? t('navigation.topics')
            : t(key)}
        </NavLink>
      ))}
      {activeSpace?.type === 'organization' && (
        <NavLink
          to="/org-files"
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'workspace-nav-link flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
              isActive
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )
          }
        >
          <AnimatedIcon icon={FileStack} motion="lift" />
          {t('navigation.orgFiles')}
        </NavLink>
      )}
    </nav>
  );
}

export function Brand() {
  const { t } = useTranslation();

  return (
    <Link to="/dashboard" className="flex items-center gap-3" aria-label={t('navigation.home')}>
      <span className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-xl">
        <AnimatedIcon icon={BookOpen} motion="turn" size={18} />
      </span>
      <span className="min-w-0 max-sm:hidden">
        <span className="block truncate text-sm font-bold tracking-tight">LearnTogether</span>
      </span>
    </Link>
  );
}
